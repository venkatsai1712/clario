# Architecture

Clario uses one Express process, MongoDB and a React client. The worker claims persisted email jobs inside the API process. Google credentials remain server-side. Only approved synthetic text may leave the connected demo. No external payment is performed.

- [Service boundaries and ownership](design/functions.md)
- [Collections and indexes](design/data.md)
- [HTTP examples](api-contracts.md)
- [Request and recovery diagrams](design/flows.md)

## The decision boundary

The model proposes. Backend code checks the supporting text, owner, reference, issuer, currency and amount. For an interactive receipt, only the owner can confirm a qualifying bill. Even one exact match stays pending until approval. Isolated matching tests may use an injected automatic decision. There is no public switch for automatic completion.

A manual completion and a receipt approval both use a conditional pending-state update. Duplicate imports are scoped by owner, source and externalId. A replay checks existing links before any new match. A review can be finished work for the runner while still waiting for its owner.
