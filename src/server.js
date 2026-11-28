import { createApp } from "./app.js";

const port = process.env.PORT ?? 1234;

const app = createApp();

app.listen(port, () => {
  console.log(`Server is up and running on port ${port}`);
});
