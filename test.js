const test = require('brittle')
const promClient = require('bare-prom-client')
const Hyperdht = require('hyperdht')
const createTestnet = require('hyperdht/testnet')
const HyperDhtStats = require('.')

const DEBUG = false

test('Prometheus metrics', async (t) => {
  const testnet = await createTestnet()
  const bootstrap = testnet.bootstrap

  const dht = new Hyperdht({ bootstrap, firewalled: false, host: '127.0.0.1' })
  const stats = new HyperDhtStats(dht)
  stats.registerPrometheusMetrics(promClient, { includeDetailed: true })

  t.teardown(async () => {
    promClient.register.clear()
    await dht.destroy()
    await testnet.destroy()
  })

  {
    const metrics = await promClient.register.metrics()
    const lines = metrics.split('\n')

    if (DEBUG) console.log(metrics)

    t.is(getMetricValue(lines, 'dht_consistent_punches'), 0, 'dht_consistent_punches')
    t.is(getMetricValue(lines, 'dht_random_punches'), 0, 'dht_random_punches')
    t.is(getMetricValue(lines, 'dht_open_punches'), 0, 'dht_open_punches')
    t.is(getMetricValue(lines, 'dht_holepunch_try_later_total'), 0, 'dht_holepunch_try_later_total')
    t.is(
      getMetricValue(lines, 'dht_holepunch_try_later_relayed_handshakes_total'),
      0,
      'dht_holepunch_try_later_relayed_handshakes_total'
    )
    t.is(getMetricValue(lines, 'dht_relay_attempts'), 0, 'dht_relay_attempts')
    t.is(getMetricValue(lines, 'dht_relay_successes'), 0, 'dht_relay_successes')
    t.is(getMetricValue(lines, 'dht_relay_aborts'), 0, 'dht_relay_aborts')
    t.is(getMetricValue(lines, 'dht_active_queries'), 0, 'dht_active_queries')
    t.is(getMetricValue(lines, 'dht_total_queries'), 0, 'dht_total_queries')
    t.is(getMetricValue(lines, 'dht_total_query_requests'), 0, 'dht_total_query_requests')
    t.is(getMetricValue(lines, 'dht_total_background_queries'), 0, 'dht_total_background_queries')
    t.is(
      getMetricValue(lines, 'dht_total_background_query_requests'),
      0,
      'dht_total_background_query_requests'
    )
    t.is(sumMetric(lines, 'dht_requests_per_query_count'), 0, 'dht_requests_per_query_count')
    t.is(getMetricValue(lines, 'dht_total_requests'), 0, 'init dht_total_requests')
    t.is(getMetricValue(lines, 'dht_active_requests'), 0, 'init dht_active_requests')
    t.is(getMetricValue(lines, 'dht_socket_pool_sockets_added'), 0, 'dht_socket_pool_sockets_added')
    t.is(
      getMetricValue(lines, 'dht_socket_pool_sockets_removed'),
      0,
      'dht_socket_pool_sockets_removed'
    )
    t.is(getMetricValue(lines, 'udx_total_bytes_transmitted'), 0, 'udx_total_bytes_transmitted')
    t.is(getMetricValue(lines, 'udx_total_packets_transmitted'), 0, 'udx_total_packets_transmitted')
    t.is(getMetricValue(lines, 'udx_total_bytes_received'), 0, 'udx_total_bytes_received')
    t.is(getMetricValue(lines, 'udx_total_packets_received'), 0, 'udx_total_packets_received')
    t.is(getMetricValue(lines, 'udx_packets_dropped_total'), 0, 'udx_packets_dropped_total') // Note: only true for Linux, this stat is not defined on mac/windows
    t.is(getMetricValue(lines, 'dht_streams'), 0, 'dht_streams')
    t.is(getMetricValue(lines, 'dht_pending_writes'), 0, 'dht_pending_writes')
    t.is(
      getMetricValue(lines, 'dht_client_socket_bytes_transmitted'),
      0,
      'dht_client_socket_bytes_transmitted'
    )
    t.is(
      getMetricValue(lines, 'dht_client_socket_packets_transmitted'),
      0,
      'dht_client_socket_packets_transmitted'
    )
    t.is(
      getMetricValue(lines, 'dht_client_socket_bytes_received'),
      0,
      'dht_client_socket_bytes_received'
    )
    t.is(
      getMetricValue(lines, 'dht_client_socket_packets_received'),
      0,
      'dht_client_socket_packets_received'
    )
    t.is(
      getMetricValue(lines, 'dht_server_socket_bytes_transmitted'),
      0,
      'dht_server_socket_bytes_transmitted'
    )
    t.is(
      getMetricValue(lines, 'dht_server_socket_packets_transmitted'),
      0,
      'dht_server_socket_packets_transmitted'
    )
    t.is(
      getMetricValue(lines, 'dht_server_socket_bytes_received'),
      0,
      'dht_server_socket_bytes_received'
    )
    t.is(
      getMetricValue(lines, 'dht_server_socket_packets_received'),
      0,
      'dht_server_socket_packets_received'
    )
    t.is(getMetricValue(lines, 'dht_nr_nodes'), 0, 'dht_nr_nodes received')
    t.is(getMetricValue(lines, 'dht_nr_unique_node_ips'), 0, 'dht_nr_unique_node_ips')
    t.is(getMetricValue(lines, 'dht_is_firewalled'), 0, 'dht_is_firewalled')
    t.is(getMetricValue(lines, 'dht_ping_received'), 0, 'dht_ping_received')
    t.is(getMetricValue(lines, 'dht_ping_transmitted'), 0, 'dht_ping_transmitted')
    t.is(getMetricValue(lines, 'dht_ping_nat_received'), 0, 'dht_ping_nat_received')
    t.is(getMetricValue(lines, 'dht_ping_nat_transmitted'), 0, 'dht_ping_nat_transmitted')
    t.is(getMetricValue(lines, 'dht_find_node_received'), 0, 'dht_find_node_received')
    t.is(getMetricValue(lines, 'dht_find_node_transmitted'), 0, 'dht_find_node_transmitted')
    t.is(getMetricValue(lines, 'dht_down_hint_received'), 0, 'dht_down_hint_received')
    t.is(getMetricValue(lines, 'dht_down_hint_transmitted'), 0, 'dht_down_hint_transmitted')

    // Flow where it is persistent is a bit harder to test,
    // so that path is untested for now
    t.is(
      getMetricValue(lines, 'dht_nr_records', { errOnNoMatch: false }),
      null,
      'dht_nr_records not exported when not persistent'
    )
  }

  await dht.fullyBootstrapped()

  {
    const { host, port } = dht.remoteAddress()
    const remoteAddress = `${host}:${port}`

    const metrics = await promClient.register.metrics()
    const lines = metrics.split('\n')
    const nameWithLabel = `dht_remote_address{address="${remoteAddress}"}`
    t.is(getMetricValue(lines, nameWithLabel), 1, 'Returns correct remote address when available')
  }

  {
    const q = dht.findNode(dht.table.id)
    await q.finished()

    const metrics = await promClient.register.metrics()
    const lines = metrics.split('\n')

    const backgroundRequests = getMetricValue(lines, 'dht_total_background_query_requests')
    t.ok(getMetricValue(lines, 'dht_total_background_queries') > 0, 'bootstrapping ran queries')
    t.ok(backgroundRequests > 0, 'bootstrapping sent query requests')
    t.is(
      getMetricValue(lines, 'dht_total_query_requests'),
      backgroundRequests + q.requests,
      'dht_total_query_requests adds up the background and foreground requests'
    )

    // Background queries from bootstrapping may still be running, so only check the foreground one
    const foreground = { background: 'false', source: 'table', from_table: 'true' }
    t.is(sumMetric(lines, 'dht_requests_per_query_count', foreground), 1, 'query observed')
    t.is(sumMetric(lines, 'dht_requests_per_query_sum', foreground), q.requests, 'query requests')
    t.is(
      sumMetric(lines, 'dht_requests_per_query_bucket', { ...foreground, le: '300' }),
      1,
      'buckets exported with includeDetailed'
    )
    t.ok(
      sumMetric(lines, 'dht_requests_per_query_count', { background: 'true' }) > 0,
      'background queries observed'
    )
  }

  {
    const nrConnections = 2
    const clients = []
    t.teardown(async () => {
      await Promise.all(clients.map((c) => c.destroy()))
    })

    const server = dht.createServer((socket) => socket.on('error', () => {}))
    await server.listen()

    // The socket pool is only used while holepunching, so the peers
    // connecting to us must be firewalled (the default)
    for (let i = 0; i < nrConnections; i++) {
      const client = new Hyperdht({ bootstrap, host: '127.0.0.1' })
      clients.push(client)

      const socket = client.connect(server.publicKey)
      socket.on('error', () => {})
      await new Promise((resolve) => socket.on('open', resolve))
      socket.destroy()
    }

    // Sockets leave the pool a bit after their stream closes
    while (stats.socketPool.socketsRemoved !== nrConnections) {
      await new Promise((resolve) => setTimeout(resolve, 20))
    }

    const metrics = await promClient.register.metrics()
    const lines = metrics.split('\n')

    t.is(
      getMetricValue(lines, 'dht_socket_pool_sockets_added'),
      nrConnections,
      'dht_socket_pool_sockets_added'
    )
    t.is(
      getMetricValue(lines, 'dht_socket_pool_sockets_removed'),
      nrConnections,
      'dht_socket_pool_sockets_removed'
    )
  }
})

test('toString', async (t) => {
  const testnet = await createTestnet()
  const bootstrap = testnet.bootstrap

  const dht = new Hyperdht({ bootstrap, firewalled: false })

  t.teardown(async () => {
    await dht.destroy()
    await testnet.destroy()
  })

  const stats = new HyperDhtStats(dht)
  const str = stats.toString()
  t.ok(str.includes('UDX Stats', 'toString includes udx stats'))
  t.ok(str.includes('DHT Stats', 'toString includes DHT stats'))
})

test('toJson', async (t) => {
  const testnet = await createTestnet()
  const bootstrap = testnet.bootstrap

  const dht = new Hyperdht({ bootstrap, firewalled: false })
  const stats = new HyperDhtStats(dht)
  stats.registerPrometheusMetrics(promClient)

  t.teardown(async () => {
    promClient.register.clear()
    await dht.destroy()
    await testnet.destroy()
  })

  const nrStrStats = stats.toString().split('\n').length - 2 // 2 headers, all other lines are stats
  const nrPromStats = (await promClient.register.metrics()).split('\n\n').length

  // Some stats are nested for JSON, so we want to count all the nested stats
  const countStats = (obj) =>
    Object.values(obj).reduce(
      (n, value) => n + (value !== null && typeof value === 'object' ? countStats(value) : 1),
      0
    )
  const nrJsonStats = countStats(stats.toJson())

  t.is(nrStrStats, 49, 'expected nr of stats')
  t.is(nrJsonStats, nrStrStats)
  // Prometheus lacks dht_nr_records (not set since not yet persisted) but has
  // the dht_requests_per_query histogram on top, so both offsets cancel out
  t.is(nrPromStats, nrStrStats, 'equal prometheus and JSON stats')
})

test('dht_requests_per_query only exports its buckets with includeDetailed', async (t) => {
  const testnet = await createTestnet()
  const bootstrap = testnet.bootstrap

  const dht = new Hyperdht({ bootstrap, firewalled: false, host: '127.0.0.1' })
  const stats = new HyperDhtStats(dht)
  stats.registerPrometheusMetrics(promClient)

  t.teardown(async () => {
    promClient.register.clear()
    await dht.destroy()
    await testnet.destroy()
  })

  await dht.fullyBootstrapped()
  const q = dht.findNode(dht.table.id)
  await q.finished()

  const lines = (await promClient.register.metrics()).split('\n')
  const foreground = { background: 'false', source: 'table', from_table: 'true' }
  t.is(sumMetric(lines, 'dht_requests_per_query_count', foreground), 1, 'query observed')
  t.is(sumMetric(lines, 'dht_requests_per_query_sum', foreground), q.requests, 'query requests')

  const buckets = lines.filter((l) => l.startsWith('dht_requests_per_query_bucket{'))
  t.ok(buckets.length > 0, 'series exported')
  t.ok(
    buckets.every((l) => l.includes('le="+Inf"')),
    'only the +Inf bucket'
  )
})

function getMetricValue(lines, name, { errOnNoMatch = true } = {}) {
  const match = lines.find((l) => l.startsWith(`${name} `))
  if (!match) {
    if (errOnNoMatch) throw new Error(`No match for ${name}`)
    return null
  }

  const value = parseInt(match.split(' ')[1])
  if (DEBUG) console.log(name, '->', value)

  return value
}

// Sums the values of all series of a labelled metric that have the given labels
function sumMetric(lines, name, labels = {}) {
  const wanted = Object.entries(labels).map(([k, v]) => `${k}="${v}"`)
  let sum = 0
  for (const line of lines) {
    if (!line.startsWith(`${name}{`)) continue
    const [series, value] = line.split(' ')
    if (wanted.every((label) => series.includes(label))) sum += parseInt(value)
  }
  return sum
}
