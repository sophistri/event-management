import { describe, it, expect } from "vitest";
import { signupSchema, loginSchema } from "./auth.schema";

describe('signupSchema', () => {

    const valid = {
        email: 'user123@email.com',
        username: 'user123',
        password: 'qwerty123',
        name: 'generic name'
    };

    it('accepts valid inputs', () => {
        const result = signupSchema.safeParse(valid);
        expect(result.success).toBe(true); 
    })

    it('rejects invalid email', () => {
        const input = { ...valid, email: 'not-an-email' };

        const result = signupSchema.safeParse(input);
        expect(result.success).toBe(false); 
    })

    it.each([
        ['too short', 'u1'],
        ['too long', 'a'.repeat(25)],
        ['invalid characters', 'user name !#']
    ])('rejects a username that is %s', (_label, username) => {
        const result = signupSchema.safeParse({ ...valid, username });
        expect(result.success).toBe(false);
    });

    //username boundaries
    it.each([
        { username: 'abc', expected: true },
        { username: 'ab', expected: false },
        { username: 'a'.repeat(20), expected: true },
        { username: 'a'.repeat(24), expected: true },
        { username: 'a_b_c', expected: true },
    ])

    it('rejects invalid password', () => {
        const input = { ...valid, password: '1234567' };

        const result = signupSchema.safeParse(input);
        expect(result.success).toBe(false); 
    });

    it('rejects invalid name', () => {
        const input = { ...valid, name: '' };

        const result = signupSchema.safeParse(input);
        expect(result.success).toBe(false); 
    })

})

describe('loginSchema', () => {

    it('accepts valid inputs', () => {
        const input = {
            identifier: 'user123',
            password: 'qwerty123'
        };

        const result = loginSchema.safeParse(input);
        expect(result.success).toBe(true); 
    })

    it('rejects invalid identifier', () => {
        const input = {
            identifier: '',
            password: 'qwerty123'
        };

        const result = loginSchema.safeParse(input);
        expect(result.success).toBe(false); 

        const { fieldErrors } = result.error.flatten();
        expect(fieldErrors.identifier).toContain('Email or username is required');
    })

    it('rejects empty password', () => {
        const input = {
            identifier: 'user123@email.com',
            password: ''
        };

        const result = loginSchema.safeParse(input);
        expect(result.success).toBe(false); 

        const { fieldErrors } = result.error.flatten();
        expect(fieldErrors.password).toBeDefined();
    })

})