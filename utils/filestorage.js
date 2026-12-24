
const fs = require("node:fs/promises");
const path = require("node:path");

const dbPath = path.join(__dirname, "..", "data", "db.json");

async function loadData() {
    const fileContent = await fs.readFile(dbPath, "utf-8");
    return JSON.parse(fileContent);
}

async function saveData(data) {
    await fs.writeFile(
        dbPath,
        JSON.stringify(data, null, 2),
        "utf-8"
    );
}

module.exports = { loadData, saveData };
