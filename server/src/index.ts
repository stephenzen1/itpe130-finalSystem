import { app } from "./app";
import { config } from "./config";

app.listen(config.port, (error) => {
  if (error) throw error; // for example: the port is already in use
  console.log(`API running at http://localhost:${config.port}/api`);
});
