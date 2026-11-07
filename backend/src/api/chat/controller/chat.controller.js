import { createSeviceConversation } from "../service/chat.service.js";
const createConversationController = async (req, res) => {
  try {
    const {question} = req.body;
    const result = await createSeviceConversation(question);
    res.status(201).json({
      message: "Conversation created successfully",
      data: result
    });
  } catch (error) {
    console.error("Error creating conversation:", error);
      res.status(error.status || 500).json({
      success: false,
      message: error.message || "Internal Server Error"
    });
  }
};

const getConversationsController = async (req, res) => {
  try {
    await res.send("Conversations retrieved successfully");
  } catch (error) {
    console.error("Error retrieving conversations:", error);
    res.status(500).send("Error retrieving conversations");
  }
};
export { createConversationController, getConversationsController };
