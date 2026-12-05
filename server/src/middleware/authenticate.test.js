import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { authenticate, optionalAuthenticate } from './authenticate';
import jwt from 'jsonwebtoken';


// hooks
beforeEach( () => {
    vi.stubEnv('JWT_SECRET', 'test-secret'); // required for verifying tokens
});

afterEach( () => {
    vi.unstubAllEnvs();
})


// helpers
function makeRes() {
    return { status: vi.fn().mockReturnThis(), json: vi.fn() };
}


describe('authenticate', () => {

    // no token sent at all
    it('401 no token', () => {
        const req = { cookies: {} }; // test for when no cookies in req 
        const res = makeRes();
        const next = vi.fn();
        authenticate(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    // a random fake malformed token was sent
    it('401 fake token', () => {
        const req = { cookies: { token: 'fake-token' } };
        const res = makeRes();
        const next = vi.fn();
        authenticate(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    // token signed with correct secret - success case
    it('success for real token', () => {
        const token = jwt.sign({ sub: 'user123' }, 'test-secret');
        const req = { cookies: { token } };
        const res = makeRes();
        const next = vi.fn();
        authenticate(req, res, next);
        expect(req.userId).toEqual('user123');
        expect(next).toHaveBeenCalled();
    });

    // token signed with fake secret - forged
    it('401 forged token - fake secret', () => {
        const token = jwt.sign({ sub: 'user123' }, 'some-other-test-secret');
        const req = { cookies: { token } };
        const res = makeRes();
        const next = vi.fn();
        authenticate(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    })

    // expired token
    it('401 expired token', () => {
        const token = jwt.sign({ sub: 'user123' }, 'test-secret', { expiresIn: -10 });
        const req = { cookies: { token } };
        const res = makeRes();
        const next = vi.fn();
        authenticate(req, res, next);
        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    })

});

describe('optional authenticate', () => {

    it('no token - OPTIONAL ROUTE', () => {
        const req = { cookies: {} }; // test for when no cookies in req 
        const res = makeRes();
        const next = vi.fn();
        optionalAuthenticate(req, res, next);
        expect(req.userId).toBeUndefined();
        expect(next).toHaveBeenCalled();
    })

    it('valid token - OPTIONAL ROUTE', () => {
        const token = jwt.sign({ sub: 'user123' }, 'test-secret');
        const req = { cookies: { token } };
        const res = makeRes();
        const next = vi.fn();
        optionalAuthenticate(req, res, next);
        expect(req.userId).toEqual('user123');
        expect(next).toHaveBeenCalled();
    })

    it('expired token - OPTIONAL ROUTE', () => {
        const token = jwt.sign({ sub: 'user123' }, 'test-secret', { expiresIn: -10 });
        const req = { cookies: { token } };
        const res = makeRes();
        const next = vi.fn();
        optionalAuthenticate(req, res, next);
        expect(req.userId).toBeUndefined();
        expect(next).toHaveBeenCalled();
    })

    it('401 fake secret - OPTIONAL ROUTE', () => {
        const token = jwt.sign({ sub: 'user123' }, 'some-other-test-secret');
        const req = { cookies: { token } };
        const res = makeRes();
        const next = vi.fn();
        optionalAuthenticate(req, res, next);
        expect(req.userId).toBeUndefined();
        expect(next).toHaveBeenCalled();
    })

})