import 'express';

declare global {
  namespace Express {
    interface UserPrincipal {
      id: string;
      email: string;
    }
    interface Request {
      user?: UserPrincipal;
    }
  }
}

export {};
