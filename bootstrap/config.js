const CONSTANTS = Object.freeze({
    DIR: process.cwd(),
    STORAGE_DIR: `${process.cwd()}/storage`,
    JWT_EXPIRES_SECONDS: 60 * 60 * 8,
    CACHE_TTL_SECONDS: 60,
    IMAGE_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.gif', '.webp']
})

export default CONSTANTS
