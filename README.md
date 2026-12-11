# HyperDHT Stats

[HyperDHT](https://github.com/holepunchto/hyperdht) stats, with Prometheus support.

## Install

```
npm i hyperdht-stats
```

## Example

To use with Prometheus:

```
const Hyperdht = require('hyperdht')
const DhtStats = require('hyperdht-stats')
const promClient = require('bare-prom-client')

const dht = new Hyperdht()
const stats = new DhtStats(dht)

stats.registerPrometheusMetrics(promClient)

// In practice metrics are exposed to a metrics scraper
// over a server, but to illustrate we just print them
const metrics = await promClient.register.metrics()
console.log(metrics)
```

## Usage Without Prometheus

`stats.toString()` returns a string overview of all stats.

`stats.toJson()` returns a JSON overview of all stats.

## API

#### `const stats = new DhtStats(dht)`

Creates a stats instance for the HyperDHT instance `dht`.

#### `stats.registerPrometheusMetrics(promClient, opts = {})`

Registers all stats as metrics with `promClient`.

`opts` include:

```js
{
  includeDetailed: false // Default false. Set to true to include additional detail, including the buckets of the dht_requests_per_query histogram, for percentiles. Note: adds additional time series.
}
```
