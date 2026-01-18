const jwt = {
    secret: process.env.JWT_SECRET,
    accessTokenTTL: Number(process.env.ACCESS_TOKEN_TTL),
    refreshTokenTTL: Number(process.env.REFRESH_TOKEN_TTL),
};

export default jwt;
