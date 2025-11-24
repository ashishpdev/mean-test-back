const fs = require("fs");
const path = require("path");

exports.deleteFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(path.join(__dirname, "../../", filePath))) {
      fs.unlinkSync(path.join(__dirname, "../../", filePath));
    }
  } catch (err) {
    console.log("Error deleting file:", err);
  }
};
