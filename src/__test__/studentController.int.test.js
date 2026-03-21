import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import {MongoMemoryServer} from 'mongodb-memory-server';

import studentRoutes from '../routes/studentRoutes.js';
import {afterAll, test, afterEach, beforeAll, describe, expect} from "@jest/globals";

// --------------------
// 1. SETUP APP
// --------------------

const app = express();
app.use(express.json());
app.use('/', studentRoutes);

// --------------------
// 2. IN-MEMORY DB
// --------------------

let mongoServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();

    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
        await collections[key].deleteMany();
    }
});

// --------------------
// 3. TESTS
// --------------------

describe('Student Controller Integration', () => {

    // ---------- addStudent ----------

    test('POST /student -> 400 invalid body (no id)', async () => {
        const res = await request(app)
            .post('/student')
            .send({name: 'Anton', password: '123'});

        expect(res.status).toBe(400);
    });

    test('POST /student -> 400 invalid body (id not number)', async () => {
        const res = await request(app)
            .post('/student')
            .send({id: 'abc', name: 'Anton', password: '123'});

        expect(res.status).toBe(400);
    });

    test('POST /student -> 204 success', async () => {
        const res = await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        expect(res.status).toBe(204);
    });

    test('POST /student -> 409 duplicate', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        expect(res.status).toBe(409);
    });

    // ---------- findStudent ----------

    test('GET /student/:id -> 200', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app).get('/student/1');

        expect(res.status).toBe(200);
        expect(res.body.name).toBe('Anton');
    });

    test('GET /student/:id -> 404', async () => {
        const res = await request(app).get('/student/999');

        expect(res.status).toBe(404);
    });

    // ---------- deleteStudent ----------

    test('DELETE /student/:id -> 200', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app).delete('/student/1');

        expect(res.status).toBe(200);
    });

    test('DELETE /student/:id -> 404', async () => {
        const res = await request(app).delete('/student/999');

        expect(res.status).toBe(404);
    });

    // ---------- updateStudent ----------

    test('PATCH /student/:id -> 400 invalid body (wrong field)', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/student/1')
            .send({id: 2});

        expect(res.status).toBe(400);
    });

    test('PATCH /student/:id -> 400 invalid body (wrong type of field)', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/student/1')
            .send({password: 20029});

        expect(res.status).toBe(400);
    })

    test('PATCH /student/:id -> 200', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/student/1')
            .send({name: 'NewName'});

        expect(res.status).toBe(200);
        expect(res.body.name).toBe('NewName');
    });

    test('PATCH /student/:id -> 404', async () => {
        const res = await request(app)
            .patch('/student/999')
            .send({name: 'NewName'});

        expect(res.status).toBe(404);
    });

    // ---------- addScore ----------

    test('PATCH /score/student/:id -> 400 invalid body (wrong type of field(score is string))', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/score/student/1')
            .send({examName: 'NewExam', score: '22'});

        expect(res.status).toBe(400);
    });

    test('PATCH /score/student/:id -> 400 invalid body (invalid value of field score(< 0))', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/score/student/1')
            .send({examName: 'NewExam', score: -99});

        expect(res.status).toBe(400);
    });

    test('PATCH /score/student/:id -> 400 invalid body (no required field)', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/score/student/1')
            .send({examName: 'NewExam'});

        expect(res.status).toBe(400);
    })

    test('PATCH /score/student/:id -> 204', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .patch('/score/student/1')
            .send({examName: 'math', score: 90});

        expect(res.status).toBe(204);
    });

    test('PATCH /score/student/:id -> 404', async () => {
        const res = await request(app)
            .patch('/score/student/999')
            .send({examName: 'math', score: 90});

        expect(res.status).toBe(404);
    });

    // ---------- findByName ----------

    test('GET /students/name/:name -> case insensitive', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        const res = await request(app)
            .get('/students/name/anton');

        expect(res.body.length).toBe(1);
        expect(res.body).toEqual([{id: 1, name: 'Anton', scores: {}}])
    });

    // ---------- countByNames ----------

    test('GET /quantity/students -> count multiple names', async () => {
        await request(app).post('/student').send({id: 1, name: 'Anton', password: '123'});
        await request(app).post('/student').send({id: 2, name: 'Ivan', password: '123'});

        const res = await request(app)
            .get('/quantity/students?names=Anton&names=Ivan');

        expect(res.body).toBe(2);
    });

    // ---------- findByMinScore ----------

    test('GET /students/exam/:exam/minscore/:minScore', async () => {
        await request(app)
            .post('/student')
            .send({id: 1, name: 'Anton', password: '123'});

        await request(app)
            .patch('/score/student/1')
            .send({examName: 'math', score: 90});

        const res = await request(app)
            .get('/students/exam/math/minscore/80');

        expect(res.body.length).toBe(1);
    });

});