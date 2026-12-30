import { collection } from "../config/database.js";

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const students = {
  list: ({ name, course, courseId, limit = 30 } = {}) => {
    const filter = {};
    if (name) filter.name = { $regex: escaped(name), $options: "i" };
    if (course)
      filter.course = { $regex: `^${escaped(course)}$`, $options: "i" };
    if (courseId) filter.$or = [{ courseId }, { courseIds: courseId }];
    return collection("students").find(filter).limit(limit).toArray();
  },
  get: (id) => collection("students").findOne({ id }),
  create: async (data) => {
    await collection("students").insertOne({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return data;
  },
  update: async (id, updates) =>
    collection("students").findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: "after" },
    ),
  delete: async (id) =>
    (await collection("students").deleteOne({ id })).deletedCount === 1,
};
