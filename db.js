const mysql = require("mysql2");

const db = mysql.createConnection({
  host     : "localhost",
  user     : "root",
  password : "11111111",  // ← put your MySQL password here
                               // if no password, leave the "" empty
  database : "lcms_db"
});

db.connect((err) => {
  if (err) {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  }
  console.log("Connected to MySQL!");
});

module.exports = db;
