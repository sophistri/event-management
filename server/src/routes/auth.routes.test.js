import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app';
import { describe, it, expect,beforeAll, afterAll, afterEach, vi, beforeEach } from "vitest";

let mongo;

const validuser = {
    email: 'user123@email.com',
    username: 'user123',
    password: 'qwerty123',
    name: 'generic name'
};

const validlogin = {
    identifier: 'user123',
    password: 'qwerty123'
};

const validsignup = {
    email: 'user1234@email.com',
    username: 'user1234',
    password: 'qwerty1234',
    name: 'generic name'
}

beforeEach( async () => {
    await request(app).post('/api/auth/signup').send(validuser)
});

beforeAll( async () => {
    mongo = await MongoMemoryServer.create(); // start the in mem server
    const uri = mongo.getUri();
    await mongoose.connect(uri);
    vi.stubEnv('JWT_SECRET', 'test-secret'); // set the JWT secret
}, 60000); // wait for a min cause first start can be slow

afterEach( async () => {
    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map( c => c.deleteMany({}) ));
})

afterAll( async () => {
    await mongoose.disconnect();
    await mongo.stop();
})


// tsts

describe('signup', () => {

    it('201 success', async () => {
        const res = await request(app).post('/api/auth/signup').send(validsignup);

        expect(res.status).toBe(201);
        expect(res.body.user).toMatchObject({
            email: validsignup.email,
            username: validsignup.username,
            name: validsignup.name
        });
        expect(res.body.user.passwordHash).toBeUndefined();
        expect(res.headers['set-cookie'][0]).toContain('token=');
    });

    it('409 duplicate signup', async () => {
        await request(app).post('/api/auth/signup').send(validsignup);
        const res = await request(app).post('/api/auth/signup').send(validsignup);

        expect(res.status).toBe(409);
        
    });

});

describe('login', () => {

    it('200 login with username', async () => {
        const res = await request(app).post('/api/auth/login').send({ ...validlogin, identifier: 'user123' });

        expect(res.status).toBe(200);
        expect(res.body.user).toMatchObject({
            email: validuser.email,
            username: validuser.username,
            name: validuser.name
        });
        expect(res.body.user.passwordHash).toBeUndefined();
        expect(res.headers['set-cookie'][0]).toContain('token=');
    });

    it('200 login with email', async () => {
        const res = await request(app).post('/api/auth/login').send({ ...validlogin, identifier: 'user123@email.com' });

        expect(res.status).toBe(200);
        expect(res.body.user).toMatchObject({
            email: validuser.email,
            username: validuser.username,
            name: validuser.name
        });
        expect(res.body.user.passwordHash).toBeUndefined();
        expect(res.headers['set-cookie'][0]).toContain('token=');
    });

    it('401 wrong password', async () => {
        const res = await request(app).post('/api/auth/login').send({ ...validlogin, password: 'wrong-password' });

        expect(res.status).toBe(401);
        expect(res.body.error).toBe('Invalid credentials');
    })

    it('401 nonexistent user', async () => {
        const res = await request(app).post('/api/auth/login').send({ ...validlogin, identifier: 'unknown-user' });

        expect(res.status).toBe(401);
        expect(res.body.error).toBe('Invalid credentials');
    })

    it('400 empty password', async () => {
        const res = await request(app).post('/api/auth/login').send({ ...validlogin, password: '' });

        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Validation failed');
        expect(res.body.details.password).toBeDefined();
    })

});

describe('me', () => {

    it('401 no cookie', async () => {
        const res = await request(app).get('/api/auth/me');

        expect(res.status).toBe(401);
        expect(res.body.error).toBe('Not logged in');
    });

    it('200 already logged in', async () => {
        const agent = request.agent(app);
        await agent.post('/api/auth/login').send(validlogin);
        const res = await agent.get('/api/auth/me');

        expect(res.status).toBe(200);
        expect(res.body.user).toMatchObject({
            email: validuser.email,
            username: validuser.username,
            name: validuser.name
        });
        expect(res.body.user.passwordHash).toBeUndefined();
    });

    it('401 logged out', async () => {
        const agent = request.agent(app);
        await agent.post('/api/auth/login').send(validlogin);
        await agent.post('/api/auth/logout')
        const res = await agent.get('/api/auth/me');

        expect(res.status).toBe(401);
        expect(res.body.error).toBe('Not logged in');
    });

});