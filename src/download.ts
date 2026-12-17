import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import { Entry } from './ledger'
import { receipt } from './receipt'
export async function download(t: Entry) {
  const safe = receipt(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
  const html =
    '<html><meta charset="utf-8"><body style="padding:28px;color:#382390"><pre style="white-space:pre-wrap;line-height:2">' +
    safe +
    '</pre></body></html>'
  if (!(await Sharing.isAvailableAsync())) return Print.printAsync({ html })
  const { uri } = await Print.printToFileAsync({ html })
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: 'Save demo receipt',
  })
}
