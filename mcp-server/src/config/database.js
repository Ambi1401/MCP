import { MongoClient } from "mongodb";
import { env } from "./env.js";

let client;
let database;

export async function connectDatabase() {
  client = new MongoClient(env.MONGODB_URI);
  await client.connect();
  database = client.db(env.MONGODB_DB);

  const students = database.collection("students");
  const courses = database.collection("courses");
  const enrollments = database.collection("enrollments");
  const users = database.collection("users");
  const refreshTokens = database.collection("refresh_tokens");

  await Promise.all([
    students.createIndexes([
      {
        key: { id: 1 },
        unique: true,
        partialFilterExpression: { id: { $exists: true } },
      },
    ]),
    courses.createIndexes([
      {
        key: { id: 1 },
        unique: true,
        partialFilterExpression: { id: { $type: "string" } },
      },
    ]),
    enrollments.createIndexes([
      {
        key: { studentId: 1, courseId: 1 },
        unique: true,
        partialFilterExpression: {
          studentId: { $type: "string" },
          courseId: { $type: "string" },
        },
      },
    ]),
    users.createIndexes([
      {
        key: { email: 1 },
        unique: true,
      },
    ]),
    refreshTokens.createIndexes([
      {
        key: { tokenHash: 1 },
        unique: true,
      },
      {
        key: { expiresAt: 1 },
        expireAfterSeconds: 0,
      },
    ]),
  ]);

  return database;
}

export function collection(name) {
  if (!database) throw new Error("Database is not connected");
  return database.collection(name);
}

export async function closeDatabase() {
  await client?.close();
  database = undefined;
  client = undefined;
}
