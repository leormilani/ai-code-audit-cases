export function createTaskHandlerA() {
  return async (req, res) => {
    let raw = "";
    for await (const chunk of req) {
      raw += chunk;
    }

    const body = raw ? JSON.parse(raw) : {};
    const task = {
      id: Date.now(),
      title: body.title.trim(),
      priority: body.priority,
    };

    res.statusCode = 201;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(task));
  };
}