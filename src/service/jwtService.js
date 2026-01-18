import jwt from "jsonwebtoken";
import jwtconfig from "#config/jwt.js";
import { randomUUID } from "crypto";
const jwtService = (userid, secret) => {
    const now = Math.floor(Date.now() / 1000);
    const token = jwt.sign(
        {
            sub: userid,
            jti: randomUUID(),
            iat: now,
            exp: now + jwtconfig.accessTokenTTL,
        },
        secret,
    );
    return token;
};

export default jwtService;
