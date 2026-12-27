import * as net from 'net';

import { UsbmuxdClient } from '../usbmuxd';

function createClient(pairRecordData: Buffer | Uint8Array): UsbmuxdClient {
  const client = new UsbmuxdClient(new net.Socket());
  (client as any).protocolClient.sendMessage = jest.fn().mockResolvedValue({
    PairRecordData: pairRecordData,
  });
  return client;
}

describe('ios/lib/client/usbmuxd', () => {
  describe('readPairRecord', () => {
    it('parses a binary pair record returned as a Uint8Array', async () => {
      const binary =
        'bplist00' +
        '\x5bpair-record' +
        '\x08' +
        '\x00\x00\x00\x00\x00\x00\x01\x01' +
        '\x00\x00\x00\x00\x00\x00\x00\x01' +
        '\x00\x00\x00\x00\x00\x00\x00\x00' +
        '\x00\x00\x00\x00\x00\x00\x00\x14';
      const pairRecordData = new Uint8Array(Buffer.from(binary, 'latin1'));
      const client = createClient(pairRecordData);

      await expect(client.readPairRecord('00008030-001A2B3C4D5E6F70')).resolves.toBe('pair-record');
    });

    it('parses an XML pair record returned as a Uint8Array', async () => {
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>' +
        '<plist version="1.0"><dict><key>HostID</key><string>HOST-ID</string></dict></plist>';
      const pairRecordData = new Uint8Array(Buffer.from(xml, 'utf8'));
      const client = createClient(pairRecordData);

      await expect(client.readPairRecord('00008030-001A2B3C4D5E6F70')).resolves.toEqual({
        HostID: 'HOST-ID',
      });
    });

    it('parses a pair record returned as a Buffer', async () => {
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>' +
        '<plist version="1.0"><dict><key>HostID</key><string>HOST-ID</string></dict></plist>';
      const client = createClient(Buffer.from(xml, 'utf8'));

      await expect(client.readPairRecord('00008030-001A2B3C4D5E6F70')).resolves.toEqual({
        HostID: 'HOST-ID',
      });
    });
  });
});
