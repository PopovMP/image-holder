"use strict";

/**
 * Bot traffic policy for the public image host.
 *
 * Image files are meant to be hot-linked and crawled, so normal crawlers and AI
 * discovery bots stay welcome. Known SEO/link-scraper bots are refused, and
 * common recon paths are answered with a short 404 instead of reaching the
 * static handler.
 */

const BLOCKED_BOTS = [
    "ahrefsbot",
    "semrushbot",
    "mj12bot",
    "dotbot",
    "blexbot",
    "dataforseobot",
    "serankingbacklinksbot",
    "trendictionbot",
    "mirendilbot",
    "riverbot",
    "keenablebot",
    "elevenlabscrawler",
    "mediatoolkitbot",
    "tphotobot",
    "archivebot"
];

const RECON_PATHS = [
    /^\/\./,
    /^\/(?:wp-admin|wp-login|wp-content|xmlrpc\.php|cgi-bin|boaform|admin|server-status|debug)(?:\/|$)/i,
    /\.php$/i
];

const NOINDEX_PATHS = [/^\/$/, /^\/login$/];

/**
 * @param {string} path
 * @returns {boolean}
 */
function isReconPath(path) {
    return RECON_PATHS.some(pattern => pattern.test(path));
}

/**
 * @type {import("express").RequestHandler}
 */
function botGuard(req, res, next) {
    const userAgent = String(req.headers["user-agent"] || "").toLowerCase();

    if (BLOCKED_BOTS.some(bot => userAgent.includes(bot))) {
        res.status(403).type("text/plain").send("Forbidden");
        return;
    }

    if (isReconPath(req.path)) {
        res.status(404).type("text/plain").send("Not found.");
        return;
    }

    if (NOINDEX_PATHS.some(pattern => pattern.test(req.path))) {
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }

    next();
}

module.exports = { BLOCKED_BOTS, botGuard, isReconPath };
