// Zod-based request validation helper
export function validate(schema) {
  return (req, _res, next) => {
    try {
      const data = schema.parse({
        body: req.body,
        params: req.params,
        query: req.query,
      });
      req.validated = data;
      next();
    } catch (e) {
      next({ status: 400, message: 'Validation error', details: e.errors });
    }
  };
}

