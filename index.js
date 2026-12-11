class HyperDhtStats {
  constructor(dht) {
    this.dht = dht
  }

  get isFirewalled() {
    return this.dht.firewalled
  }

  get punches() {
    return (
      this.dht.stats.punches || {
        consistent: 0,
        random: 0,
        open: 0,
        tryLater: 0,
        tryLaterRelayedHandshakesAtLeastOnce: 0
      }
    )
  }

  get relaying() {
    return this.dht.stats.relaying || { attempts: 0, successes: 0, aborts: 0 } // For compat with hyperdht < 6.25.0
  }

  get requests() {
    return this.dht.stats.requests || { active: 0, total: 0 } // for compat with dht-rpc < 6.20.1
  }

  get socketPool() {
    return this.dht.stats.socketPool || { socketsAdded: 0, socketsRemoved: 0 }
  }

  get queries() {
    // requests and background are for compat with dht-rpc < 6.31.1
    return { requests: 0, background: { total: 0, requests: 0 }, ...this.dht.stats.queries }
  }

  get pingCmds() {
    return this.dht.stats.commands.ping
  }

  get pingNatCmds() {
    return this.dht.stats.commands.pingNat
  }

  get downHintCmds() {
    return this.dht.stats.commands.downHint
  }

  get findNodeCmds() {
    return this.dht.stats.commands.findNode
  }

  get clientSocketBytesTransmitted() {
    return this.dht.io.clientSocket?.bytesTransmitted || 0
  }

  get clientSocketPacketsTransmitted() {
    return this.dht.io.clientSocket?.packetsTransmitted || 0
  }

  get clientSocketBytesReceived() {
    return this.dht.io.clientSocket?.bytesReceived || 0
  }

  get clientSocketPacketsReceived() {
    return this.dht.io.clientSocket?.packetsReceived || 0
  }

  get streams() {
    return this.dht.rawStreams.size
  }

  get pendingWrites() {
    let res = 0
    for (const s of this.dht.rawStreams) {
      res += s._wreqs.length - s._wfree.length
    }

    return res
  }

  get serverSocketBytesTransmitted() {
    return this.dht.io.serverSocket?.bytesTransmitted || 0
  }

  get serverSocketPacketsTransmitted() {
    return this.dht.io.serverSocket?.packetsTransmitted || 0
  }

  get serverSocketBytesReceived() {
    return this.dht.io.serverSocket?.bytesReceived || 0
  }

  get serverSocketPacketsReceived() {
    return this.dht.io.serverSocket?.packetsReceived || 0
  }

  get udxBytesTransmitted() {
    return this.dht.udx.bytesTransmitted
  }

  get udxPacketsTransmitted() {
    return this.dht.udx.packetsTransmitted
  }

  get udxBytesReceived() {
    return this.dht.udx.bytesReceived
  }

  get udxPacketsReceived() {
    return this.dht.udx.packetsReceived
  }

  get udxPacketsDropped() {
    if (
      this.dht.udx.packetsDroppedByKernel === undefined ||
      this.dht.udx.packetsDroppedByKernel === null
    ) {
      return null
    }
    if (this.dht.udx.packetsDroppedByKernel >= 2 ** 64) return 0 // not yet initialised (2**64 value normally)
    return this.dht.udx.packetsDroppedByKernel
  }

  get nrNodes() {
    return this.dht.nodes.length
  }

  getRemoteAddress() {
    const address = this.dht.firewalled
      ? { host: this.dht.host, port: this.dht.port }
      : this.dht.remoteAddress()
    if (!address?.port) return null
    return `${address.host}:${address.port}`
  }

  getLocalAddress() {
    const address = this.dht.localAddress()
    if (!address) return null
    return `${address.host}:${address.port}`
  }

  // Linear I.F.O. nodes length (could be constant by
  // listening to dht-rpc's node-added and node-removed events
  // and managing the state here)
  get nrUniqueNodeIPs() {
    const ips = new Set()
    for (const node of this.dht.nodes.toArray()) {
      ips.add(node.host)
    }
    return ips.size
  }

  get nrRecords() {
    // TODO: use a public API
    return this.dht._persistent?.records.size || null
  }
  // TODO: nrMutables, nrImmutables

  toJson() {
    return {
      isFirewalled: this.isFirewalled,
      localAddress: this.getLocalAddress(),
      remoteAddress: this.getRemoteAddress(),
      streams: this.streams,
      pendingWrites: this.pendingWrites,
      clientSocketBytesTransmitted: this.clientSocketBytesTransmitted,
      clientSocketPacketsTransmitted: this.clientSocketPacketsTransmitted,
      clientSocketBytesReceived: this.clientSocketBytesReceived,
      clientSocketPacketsReceived: this.clientSocketPacketsReceived,
      serverSocketBytesTransmitted: this.serverSocketBytesTransmitted,
      serverSocketPacketsTransmitted: this.serverSocketPacketsTransmitted,
      serverSocketBytesReceived: this.serverSocketBytesReceived,
      serverSocketPacketsReceived: this.serverSocketPacketsReceived,
      nrNodes: this.nrNodes,
      nrUniqueNodeIPs: this.nrUniqueNodeIPs,
      nrRecords: this.nrRecords || 0,
      punches: { ...this.punches },
      relaying: { ...this.relaying },
      requests: { ...this.requests },
      socketPool: { ...this.socketPool },
      queries: { ...this.queries, background: { ...this.queries.background } },
      pingCmds: { ...this.pingCmds },
      pingNatCmds: { ...this.pingNatCmds },
      findNodeCmds: { ...this.findNodeCmds },
      downHintCmds: { ...this.downHintCmds },
      udxBytesTransmitted: this.udxBytesTransmitted,
      udxPacketsTransmitted: this.udxPacketsTransmitted,
      udxBytesReceived: this.udxBytesReceived,
      udxPacketsReceived: this.udxPacketsReceived,
      udxPacketsDropped: this.udxPacketsDropped
    }
  }

  toString() {
    // Note: we do not include our remote address in the toString
    // because then sharing these stats could leak the IP
    return `DHT Stats
  - dht_remote_address: ${this.getRemoteAddress()}
  - dht_local_address: ${this.getLocalAddress()}
  - dht_is_firewalled: ${this.isFirewalled}
  - dht_streams: ${this.streams}
  - dht_pending_writes: ${this.pendingWrites}
  - dht_client_socket_bytes_transmitted: ${this.clientSocketBytesTransmitted}
  - dht_client_socket_packets_transmitted: ${this.clientSocketPacketsTransmitted}
  - dht_client_socket_bytes_received: ${this.clientSocketBytesReceived}
  - dht_client_socket_packets_received: ${this.clientSocketPacketsReceived}
  - dht_server_socket_bytes_transmitted: ${this.serverSocketBytesTransmitted}
  - dht_server_socket_packets_transmitted: ${this.serverSocketPacketsTransmitted}
  - dht_server_socket_bytes_received: ${this.serverSocketBytesReceived}
  - dht_server_socket_packets_received: ${this.serverSocketPacketsReceived}
  - dht_nr_nodes: ${this.nrNodes}
  - dht_nr_unique_node_ips: ${this.nrUniqueNodeIPs}
  - dht_nr_records: ${this.nrRecords || 0}
  - dht_consistent_punches: ${this.punches.consistent}
  - dht_random_punches: ${this.punches.random}
  - dht_open_punches: ${this.punches.open}
  - dht_holepunch_try_later_total: ${this.punches.tryLater}
  - dht_holepunch_try_later_relayed_handshakes_total: ${this.punches.tryLaterRelayedHandshakesAtLeastOnce}
  - dht_relay_attempts: ${this.relaying.attempts}
  - dht_relay_successes: ${this.relaying.successes}
  - dht_relay_aborts: ${this.relaying.aborts}
  - dht_active_requests: ${this.requests.active}
  - dht_total_requests: ${this.requests.total}
  - dht_request_responses: ${this.requests.responses}
  - dht_request_timeouts: ${this.requests.timeouts}
  - dht_request_retries: ${this.requests.retries}
  - dht_socket_pool_sockets_added: ${this.socketPool.socketsAdded}
  - dht_socket_pool_sockets_removed: ${this.socketPool.socketsRemoved}
  - dht_active_queries: ${this.queries.active}
  - dht_total_queries: ${this.queries.total}
  - dht_total_query_requests: ${this.queries.requests}
  - dht_total_background_queries: ${this.queries.background.total}
  - dht_total_background_query_requests: ${this.queries.background.requests}
  - dht_ping_received: ${this.pingCmds.rx}
  - dht_ping_transmitted: ${this.pingCmds.tx}
  - dht_ping_nat_received: ${this.pingNatCmds.rx}
  - dht_ping_nat_transmitted: ${this.pingNatCmds.tx}
  - dht_find_node_received: ${this.findNodeCmds.rx}
  - dht_find_node_transmitted: ${this.findNodeCmds.tx}
  - dht_down_hint_received: ${this.downHintCmds.rx}
  - dht_down_hint_transmitted: ${this.downHintCmds.tx}
UDX Stats
  - udx_total_bytes_transmitted: ${this.udxBytesTransmitted}
  - udx_total_packets_transmitted: ${this.udxPacketsTransmitted}
  - udx_total_bytes_received: ${this.udxBytesReceived}
  - udx_total_packets_received: ${this.udxPacketsReceived}
  - udx_packets_dropped_total: ${this.udxPacketsDropped}`
  }

  registerPrometheusMetrics(promClient, { includeDetailed = false } = {}) {
    const self = this
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_consistent_punches',
      help: 'Total number of consistent holepunches performed by the hyperdht instance',
      collect() {
        this.set(self.punches.consistent)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_random_punches',
      help: 'Total number of random holepunches performed by the hyperdht instance',
      collect() {
        this.set(self.punches.random)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_open_punches',
      help: 'Total number of open holepunches performed by the hyperdht instance',
      collect() {
        this.set(self.punches.open)
      }
    })
    new promClient.Gauge({
      name: 'dht_holepunch_try_later_total',
      help: 'Total number of times this node told a peer to try holepunching later (its random-punch limit was reached)',
      collect() {
        this.set(self.punches.tryLater)
      }
    })

    new promClient.Gauge({
      name: 'dht_holepunch_try_later_relayed_handshakes_total',
      help: 'Total handshakes which this node told to try holepunching later at least once, and which could fall back to a relay (counted once per handshake, so lower than dht_holepunch_try_later_total)',
      collect() {
        this.set(self.punches.tryLaterRelayedHandshakesAtLeastOnce)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_relay_attempts',
      help: 'Total relay attempts (as of 2025-10-06 only considers servers, not client connections)',
      collect() {
        this.set(self.relaying.attempts)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_relay_successes',
      help: 'Total relay successes (as of 2025-10-06 only considers servers, not client connections)',
      collect() {
        this.set(self.relaying.successes)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_relay_aborts',
      help: 'Total relay aborts (as of 2025-10-06 only considers servers, not client connections)',
      collect() {
        this.set(self.relaying.aborts)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_active_queries',
      help: 'Number of currently active queries in the dht-rpc instance',
      collect() {
        this.set(self.queries.active)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_total_queries',
      help: 'Total number of queries in the dht-rpc instance',
      collect() {
        this.set(self.queries.total)
      }
    })

    new promClient.Gauge({
      name: 'dht_total_query_requests',
      help: 'Total requests sent by queries while iterating, excluding commits, down hints and retries (a subset of dht_total_requests)',
      collect() {
        this.set(self.queries.requests)
      }
    })

    new promClient.Gauge({
      name: 'dht_total_background_queries',
      help: 'Total queries the dht-rpc instance ran itself to bootstrap and refresh its routing table (a subset of dht_total_queries)',
      collect() {
        this.set(self.queries.background.total)
      }
    })

    new promClient.Gauge({
      name: 'dht_total_background_query_requests',
      help: 'Total requests sent by background queries while iterating (a subset of dht_total_query_requests)',
      collect() {
        this.set(self.queries.background.requests)
      }
    })

    const requestsPerQuery = new promClient.Histogram({
      name: 'dht_requests_per_query',
      help: 'Requests a query sent while iterating, observed when it closes. source is where its first candidates came from (seeded: passed by the caller, cache: closest peers cache, table: routing table) and from_table whether it used the routing table at all, at the start or as a fallback',
      labelNames: ['background', 'source', 'from_table'],
      // The buckets take each label combination from 3 to 20 time series, so by
      // default only _sum and _count are exported, enough for averages and ratios
      buckets: includeDetailed
        ? [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 80, 100, 150, 200, 300]
        : []
    })

    // Only emitted by dht-rpc >= 6.31.1
    self.dht.on('query-close', (query) => {
      const labels = {
        background: query.background ? 'true' : 'false',
        source: query.seeded ? 'seeded' : query.cached ? 'cache' : 'table',
        from_table: query.fromTable ? 'true' : 'false'
      }
      requestsPerQuery.observe(labels, query.requests)
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_active_requests',
      help: 'Total number of active requests in the dht-rpc instance (one query can result in multiple requests)',
      collect() {
        this.set(self.requests.active)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_total_requests',
      help: 'Total number of requests made by the dht-rpc instance (one query can result in multiple requests)',
      collect() {
        this.set(self.requests.total)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_request_responses',
      help: 'Total responses received to dht-rpc requests',
      collect() {
        this.set(self.requests.responses)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_request_timeouts',
      help: 'Total dht-rpc requests that timed out',
      collect() {
        this.set(self.requests.timeouts)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_request_retries',
      help: 'Total retried dht-rpc requests',
      collect() {
        this.set(self.requests.retries)
      }
    })

    new promClient.Gauge({
      name: 'dht_socket_pool_sockets_added',
      help: 'Total sockets added to the socket pool of the DHT',
      collect() {
        this.set(self.socketPool.socketsAdded)
      }
    })

    new promClient.Gauge({
      name: 'dht_socket_pool_sockets_removed',
      help: 'Total sockets removed from the socket pool of the DHT',
      collect() {
        this.set(self.socketPool.socketsRemoved)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_ping_received',
      help: 'Total number of PING commands received',
      collect() {
        this.set(self.pingCmds.rx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_ping_transmitted',
      help: 'Total number of PING commands transmitted',
      collect() {
        this.set(self.pingCmds.tx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_ping_nat_received',
      help: 'Total number of PING_NAT commands received',
      collect() {
        this.set(self.pingNatCmds.rx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_ping_nat_transmitted',
      help: 'Total number of PING_NAT commands transmitted',
      collect() {
        this.set(self.pingNatCmds.tx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_find_node_received',
      help: 'Total number of FIND_NODE commands received',
      collect() {
        this.set(self.findNodeCmds.rx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_find_node_transmitted',
      help: 'Total number of FIND_NODE commands transmitted',
      collect() {
        this.set(self.findNodeCmds.tx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_down_hint_received',
      help: 'Total number of DOWN_HINT commands received',
      collect() {
        this.set(self.downHintCmds.rx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_down_hint_transmitted',
      help: 'Total number of DOWN_HINT commands transmitted',
      collect() {
        this.set(self.downHintCmds.tx)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'udx_total_bytes_transmitted',
      help: 'Total bytes transmitted overall (by the UDX instance of the DHT)',
      collect() {
        this.set(self.udxBytesTransmitted)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'udx_total_packets_transmitted',
      help: 'Total packets transmitted overall (by the UDX instance of the DHT)',
      collect() {
        this.set(self.udxPacketsTransmitted)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'udx_total_bytes_received',
      help: 'Total bytes received overall (by the UDX instance of the DHT)',
      collect() {
        this.set(self.udxBytesReceived)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'udx_total_packets_received',
      help: 'Total packets received overall (by the UDX instance of the DHT)',
      collect() {
        this.set(self.udxPacketsReceived)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'udx_packets_dropped_total',
      help: 'Total packets dropped (by the UDX instance of the DHT). Only defined on Linux.',
      collect() {
        if (self.udxPacketsDropped !== null) this.set(self.udxPacketsDropped)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_streams',
      help: 'Total streams managed by the DHT',
      collect() {
        this.set(self.streams)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_pending_writes',
      help: 'Total pending writes on the streams of the DHT',
      collect() {
        this.set(self.pendingWrites)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_client_socket_bytes_transmitted',
      help: 'Total bytes transmitted by the client socket of the DHT',
      collect() {
        this.set(self.clientSocketBytesTransmitted)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_client_socket_packets_transmitted',
      help: 'Total packets transmitted by the client socket of the DHT',
      collect() {
        this.set(self.clientSocketPacketsTransmitted)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_client_socket_bytes_received',
      help: 'Total bytes received by the client socket of the DHT',
      collect() {
        this.set(self.clientSocketBytesReceived)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_client_socket_packets_received',
      help: 'Total packets received by the client socket of the DHT',
      collect() {
        this.set(self.clientSocketPacketsReceived)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_server_socket_bytes_transmitted',
      help: 'Total bytes transmitted by the server socket of the DHT',
      collect() {
        this.set(self.serverSocketBytesTransmitted)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_server_socket_packets_transmitted',
      help: 'Total packets transmitted by the server socket of the DHT',
      collect() {
        this.set(self.serverSocketPacketsTransmitted)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_server_socket_bytes_received',
      help: 'Total bytes received by the server socket of the DHT',
      collect() {
        this.set(self.serverSocketBytesReceived)
      }
    })
    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_server_socket_packets_received',
      help: 'Total packets received by the server socket of the DHT',
      collect() {
        this.set(self.serverSocketPacketsReceived)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_nr_nodes',
      help: 'Total nodes in the Kademlia DHT table of this node',
      collect() {
        this.set(self.nrNodes)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_nr_unique_node_ips',
      help: 'Total unique ip addresses in the Kademlia DHT table of this node',
      collect() {
        this.set(self.nrUniqueNodeIPs)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      name: 'dht_is_firewalled',
      help: 'Whether the DHT server thinks it is behind a firewall (1) or not (0)',
      collect() {
        this.set(self.isFirewalled ? 1 : 0)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      // Gauges expect a number, so we set the address as label instead
      name: 'dht_remote_address',
      help: 'The remote address of the DHT (set only if not firewalled)',
      labelNames: ['address'],
      collect() {
        const address = self.getRemoteAddress()
        if (address) this.labels(address).set(1)
      }
    })

    new promClient.Gauge({
      // eslint-disable-line no-new
      // Gauges expect a number, so we set the address as label instead
      name: 'dht_local_address',
      help: 'The local address of the DHT (set only if not firewalled)',
      labelNames: ['address'],
      collect() {
        const address = self.getLocalAddress()
        if (address) this.labels(address).set(1)
      }
    })

    // Only if the DHT is persistent (returns 0 values if it was
    // persistent for a while but now no longer)
    self.dht.once('persistent', () => {
      new promClient.Gauge({
        // eslint-disable-line no-new
        name: 'dht_nr_records',
        help: 'Total nr of records stored by this (persistent) node',
        collect() {
          this.set(self.nrRecords || 0)
        }
      })
    })
  }
}

module.exports = HyperDhtStats
