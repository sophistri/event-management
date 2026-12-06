import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app';
import { describe, it, expect,beforeAll, afterAll, afterEach, vi } from "vitest";

let mongo;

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

    const valid = {
        email: 'user123@email.com',
        username: 'user123',
        password: 'qwerty123',
        name: 'generic name'
    };

    it('201 success', async () => {
        const res = await request(app).post('/api/auth/signup').send(valid);

        expect(res.status).toBe(201);
        expect(res.body.user).toMatchObject({
            email: valid.email,
            username: valid.username,
            name: valid.name
        });
        expect(res.body.user.passwordHash).toBeUndefined();
        expect(res.headers['set-cookie'][0]).toContain('token=');
    });

    it('409 duplicate signup', async () => {
        await request(app).post('/api/auth/signup').send(valid);
        const res = await request(app).post('/api/auth/signup').send(valid);

        expect(res.status).toBe(409);
        
    });

});