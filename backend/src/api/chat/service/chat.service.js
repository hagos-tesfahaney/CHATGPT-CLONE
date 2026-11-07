import db from "../../../../db/db.config.js";

const createSeviceConversation = async (question) => {
  try {
    if (!question.trim()) {
      const error = new Error("Question is required");
      error.status = 400;
      throw error;
    }

    await db.execute("INSERT INTO conversations (content) VALUES (?)", [
      question,
    ]);
    return `Chat saved to database with data: ${question}`;
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw error;
  }
};
export { createSeviceConversation };
