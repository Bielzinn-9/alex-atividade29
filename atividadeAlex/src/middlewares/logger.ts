import { Request, Response, NextFunction } from "express";

export const logger = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const inicio = Date.now();

  res.on("finish", () => {
    const duracao = Date.now() - inicio;

    console.log(
      `[${new Date().toISOString()}] ` +
      `${req.method} ${req.originalUrl} ` +
      `-> ${res.statusCode} (${duracao}ms)`
    );
  });

  next();
};