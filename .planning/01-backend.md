# Accounts

[Implementation guide](../docs/design/01-server.md)

## [CLA-001 · Serve a health check](https://github.com/venkatsai1712/clario/issues/1)

Why separate the app from the listener? What does this endpoint prove if MongoDB goes down?

## [CLA-002 · Validate configuration and connect MongoDB](https://github.com/venkatsai1712/clario/issues/2)

What race does awaiting connection prevent? Why validate environment strings at startup?

## [CLA-003 · Return consistent JSON errors](https://github.com/venkatsai1712/clario/issues/3)

Why does middleware order matter? How does a missing route differ from a thrown error?

## [CLA-004 · Register users and start login sessions](https://github.com/venkatsai1712/clario/issues/4)

Why is a database index needed even with an email lookup? Why regenerate the session ID?

## [CLA-005 · Protect profiles and verify logout](https://github.com/venkatsai1712/clario/issues/5)

How does authentication differ from authorization? Why is clearing a cookie alone insufficient?
