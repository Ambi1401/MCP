import { collection } from "../config/database.js";
export const courses = {
  list: ({ name, limit = 30 } = {}) => {
    const filter = name
      ? {
          name: {
            $regex: name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            $options: "i",
          },
        }
      : {};
    return collection("courses").find(filter).limit(limit).toArray();
  },
  get: (id) => collection("courses").findOne({ id }),
  create: async (data) => {
    await collection("courses").insertOne({ ...data, createdAt: new Date() });
    return data;
  },
};
