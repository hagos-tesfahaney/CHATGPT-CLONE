const errorHandler = async (err, req, res, next) => {
  try {
    return  res.status(err.status || 500).json({ 
      status: false,
      message: err.message || "Internal Server Error"
    });
  } catch (error) {
    console.error("Error in errorHandler middleware:", error);
  }
};
export default errorHandler;