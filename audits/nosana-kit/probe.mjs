import * as kit from '@nosana/kit';
const { createNosanaClient, generateWallet } = kit;
console.log('LogLevel export at runtime:', 'LogLevel' in kit ? typeof kit.LogLevel : 'not exported');
const client = createNosanaClient();
client.wallet = await generateWallet();
const me = client.wallet.address;
const tryit = async (label, fn) => { try { console.log(label, '=>', JSON.stringify(await fn())); } catch (e) { console.log(label, '=> THROWS', e.message); } };
// README: generate + validate
const signedMessage = await client.authorization.generate('Hello, Nosana!');
console.log('generate returns', signedMessage.slice(0, 30) + '...');
await tryit('README validate(msg, signedMessage)', () => client.authorization.validate('Hello, Nosana!', signedMessage));
await tryit('FIX    validate(signedMessage, address)', () => client.authorization.validate(signedMessage, me));
await tryit('FIX    validate(signedMessage, otherAddress)', async () => client.authorization.validate(signedMessage, (await generateWallet()).address));
// README: generateHeaders(method, path, body)
const h1 = await client.authorization.generateHeaders('POST', '/api/jobs', JSON.stringify({ data: 'example' }));
console.log('README generateHeaders -> header', [...h1.entries()].map(([k, v]) => k + '=' + v.split(':')[0] + ':<sig>'));
const h2 = await client.authorization.generateHeaders('Hello, Nosana!');
console.log('FIX generateHeaders -> header', [...h2.entries()].map(([k, v]) => k + '=' + v.split(':')[0] + ':<sig>'));
// README: validateHeaders(requestHeaders) - Node incoming headers are lower-case plain objects
const incoming = Object.fromEntries([...h2.entries()]);
await tryit('README validateHeaders(headers)', () => client.authorization.validateHeaders(incoming));
await tryit('FIX    validateHeaders(headers, address)', () => client.authorization.validateHeaders(incoming, me));
console.log('validateHeaders return type:', typeof client.authorization.validateHeaders(incoming, me));
// credits / api
console.log('client.api present:', !!client.api, 'credits methods:', client.api ? Object.keys(client.api.credits).join(',') : '-');
