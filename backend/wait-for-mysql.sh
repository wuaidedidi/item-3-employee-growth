#!/bin/sh
set -e

node <<'NODE'
const net = require('net');
const url = new URL(process.env.DATABASE_URL);
const host = url.hostname;
const port = Number(url.port || 3306);
let attempts = 0;

function wait() {
  attempts += 1;
  const socket = net.createConnection({ host, port });
  socket.setTimeout(2000);
  socket.on('connect', () => {
    socket.end();
    process.exit(0);
  });
  socket.on('timeout', retry);
  socket.on('error', retry);
}

function retry() {
  if (attempts >= 60) {
    process.stderr.write('MySQL 启动等待超时\n');
    process.exit(1);
  }
  setTimeout(wait, 2000);
}

wait();
NODE

