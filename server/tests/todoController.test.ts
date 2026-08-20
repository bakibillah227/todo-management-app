import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createTestApp } from './createTestApp';

const app = createTestApp();

describe('Todo Controller & REST Endpoints', () => {
  let authToken: string;
  let createdTodoId: string;

  beforeAll(async () => {
    // Register user to obtain auth token
    const uniqueEmail = `todo_qa_${Date.now()}@example.com`;
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Todo QA Tester',
        email: uniqueEmail,
        password: 'password123',
      });
    authToken = regRes.body.token;
  });

  it('rejects unauthenticated requests to /api/todos with 401', async () => {
    const res = await request(app).get('/api/todos');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('validates task creation and fails when title is empty', async () => {
    const res = await request(app)
      .post('/api/todos')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: '',
        priority: 'medium',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/title is required/i);
  });

  it('creates a new task with subtasks, tags, and category', async () => {
    const res = await request(app)
      .post('/api/todos')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Implement Sprint 15 CI Pipeline',
        description: 'Configure GitHub Actions and multi-stage Docker builds',
        priority: 'high',
        category: 'Work',
        tags: ['DevOps', 'CI', 'Docker'],
        subtasks: ['Write unit tests', 'Build Docker image'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Implement Sprint 15 CI Pipeline');
    expect(res.body.data.priority).toBe('high');
    expect(res.body.data.subtasks.length).toBe(2);

    createdTodoId = res.body.data._id || res.body.data.id;
    expect(createdTodoId).toBeDefined();
  });

  it('retrieves todos filtered for the authenticated user', async () => {
    const res = await request(app)
      .get('/api/todos')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it('updates task properties via PATCH /api/todos/:id', async () => {
    const res = await request(app)
      .patch(`/api/todos/${createdTodoId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Implement Sprint 15 CI Pipeline (Updated)',
        priority: 'low',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Implement Sprint 15 CI Pipeline (Updated)');
    expect(res.body.data.priority).toBe('low');
  });

  it('toggles task completion status via PATCH /api/todos/:id/toggle', async () => {
    const toggleRes1 = await request(app)
      .patch(`/api/todos/${createdTodoId}/toggle`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(toggleRes1.status).toBe(200);
    expect(toggleRes1.body.success).toBe(true);
    expect(toggleRes1.body.data.completed).toBe(true);

    const toggleRes2 = await request(app)
      .patch(`/api/todos/${createdTodoId}/toggle`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(toggleRes2.status).toBe(200);
    expect(toggleRes2.body.success).toBe(true);
    expect(toggleRes2.body.data.completed).toBe(false);
  });

  it('deletes the task via DELETE /api/todos/:id', async () => {
    const res = await request(app)
      .delete(`/api/todos/${createdTodoId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    // Verify task is removed
    const getRes = await request(app)
      .get(`/api/todos/${createdTodoId}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(getRes.status).toBe(404);
  });
});
