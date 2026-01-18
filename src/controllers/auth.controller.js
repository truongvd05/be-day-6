import userModel from "#models/user.model.js";
import revokedTokenModel from "#models/revokedToken.model.js";
import jwtService from "#services/jwtService.js";
import jwtconfig from "#config/jwt.js";
import crypto from "crypto";

const register = async (req, res) => {
    const { email, password } = req.body;
    if (!email || typeof email !== "string" || email.trim().length === 0) {
        return res.error("Email is required and must be valid", 400);
    }

    if (
        !password ||
        typeof password !== "string" ||
        password.trim().length < 6
    ) {
        return res.error("Password must be at least 6 characters", 400);
    }
    try {
        const emailUser = await userModel.findUserByEmail(email);
        if (emailUser.length > 0) {
            return res.error(
                "Email không hợp lệ",

                409,
            );
        }
        const result = await userModel.registerUser(email, password);
        const token = jwtService(result.insertId, jwtconfig.secret);
        res.success(
            {
                user_id: result.insertId,
                email,
            },
            201,
            {
                access_token: token,
                access_token_ttl: 3600,
            },
        );
    } catch (err) {
        console.log(err);

        return res.error("Internal server error", 500);
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || typeof email !== "string" || email.trim().length === 0) {
        return res.error("Email is required and must be valid", 400);
    }
    if (
        !password ||
        typeof password !== "string" ||
        password.trim().length < 6
    ) {
        return res.error("Password must be at least 6 characters", 400);
    }
    try {
        const user = await userModel.findUserByEmailAndPassword(
            email,
            password,
        );
        console.log(user);

        if (user.length === 0) {
            return res.error(
                "Email hoặc password không đúng",

                401,
            );
        }
        const accessToken = jwtService(user.id, jwtconfig.secret);
        const refreshtoken = crypto.randomBytes(64).toString("hex");
        const refreshTtl = new Date(
            Date.now() + jwtconfig.refreshTokenTTL * 1000,
        );
        await userModel.updateRefreshToken(user.id, refreshtoken, refreshTtl);
        return res.success(user.email, 200, {
            access_token: accessToken,
            access_token_ttl: jwtconfig.accessTokenTTL,
            refresh_token: refreshtoken,
            refresh_token_ttl: refreshTtl,
        });
    } catch (err) {
        console.log(err);
        return res.error("Internal server error", 500);
    }
};

const logout = async (req, res) => {
    const { jti, exp } = req.auth;

    if (exp <= Math.floor(Date.now() / 1000)) {
        return res.success(null, 204);
    }
    await revokedTokenModel.create({
        jti,
        user_id: req.user.id,
        expired_at: new Date(exp * 1000),
    });
    await userModel.clearRefreshToken(req.user.id);
    return res.success(null, 204);
};

const refreshTokenHandle = async (req, res) => {
    const refreshToken = req.body.refresh_token;
    if (!refreshToken) {
        return res.error("missing refresh_token");
    }
    const user = await userModel.findUserByRefreshToken(refreshToken);
    if (!user) {
        return res.error("Unauthorized", 401);
    }
    const accessToken = jwtService(user.id, jwtconfig.secret);
    const refreshtoken = crypto.randomBytes(64).toString("hex");
    const refreshTtl = new Date(Date.now() + jwtconfig.refreshTokenTTL * 1000);
    await userModel.updateRefreshToken(user.id, refreshtoken, refreshTtl);
    return res.success(
        {
            access_token: accessToken,
            access_token_ttl: jwtconfig.accessTokenTTL,
            refresh_token: refreshtoken,
            refresh_token_ttl: refreshTtl,
        },
        200,
    );
};

export default { register, login, logout, refreshTokenHandle };
