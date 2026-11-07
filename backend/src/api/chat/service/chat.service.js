import db from "../../../../db/db.config.js";

import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });


//to get the latest conversation from the database
export const getLatestConversation = async (limit = 5) => {
  const normalizedLimit = Number.parseInt(limit, 10); // Ensure limit is between 1 and 10
  const safeLimit =
    Number.isNaN(normalizedLimit) || normalizedLimit <= 0
      ? 20
      : normalizedLimit;
  const [rows] = await db.execute(
    `SELECT id, role, content, created_at FROM conversations ORDER BY id DESC LIMIT ${safeLimit}`,
  );
  return rows.reverse();
};


//to generate the response from the Gemini API
const generateResponse = async ({ rowHistorys, question }) => {
  const formattedHistory = rowHistorys.map((row) => ({
    role: row.role === "assistant" ? "model" : "user",
    parts: [
      {
        text: row.content,
      },
    ],
  }));

  // Add the new user question to the history
  const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    config: {
      temperature: 0.7,
      maxOutputTokens: 500,
    },
    history: formattedHistory,
  });

  const result = await chat.sendMessage({ message: question });
  return {
    text: result.text,
    totalTokens: result.usageMetadata.totalTokenCount,
  };
};

//to get a specific message by its ID from the database
const getMessageById = async (messageId) => {
  const [rows] = await db.execute(
    "SELECT ID, role, content, token_count, created_at FROM conversations WHERE id = ? LIMIT 1",
    [messageId],
  );
  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    token_count: rows[0].token_count,
    created_at: rows[0].created_at,
  };
};

//to create a new conversation in the database and generate a response from the Gemini API
const createSeviceConversation = async (question) => {
  try {
    if (!question.trim()) {
      const error = new Error("Question is required");
      error.status = 400;
      throw error;
    }

    const rowHistorys = await getLatestConversation(5);

    // to insert the new question into the database
    const [result] = await db.execute(
      "INSERT INTO conversations (role, content) VALUES (?, ?)",
      ["user", question],
    );

    // Generate Gemini response
    const { text, totalTokens } = await generateResponse({
      rowHistorys,
      question,
    });

    // Save assistant's response
    const [assistantResult] = await db.execute(
      "INSERT INTO conversations (role, content, token_count) VALUES (?, ?, ?)",
      ["assistant", text, totalTokens],
    );

    // Retrieve the newly created user and assistant conversations
    const userConversation = await getMessageById(result.insertId);
    const assistantConversation = await getMessageById(assistantResult.insertId);
    return {
      userConversation,
      assistantConversation,
    };
  } catch (error) {
    console.error("Error creating conversation:", error);
    throw error;
  }
};
export { createSeviceConversation };
