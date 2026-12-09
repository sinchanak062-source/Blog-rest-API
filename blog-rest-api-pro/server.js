// Entry point: loads environment variables and starts the HTTP server.
require('dotenv').config();
const app = require('./app');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Blog API running at http://localhost:${PORT}`);
  console.log(`Swagger docs at   http://localhost:${PORT}/api-docs`);
});
