export const exportToExcel = (data, filename = '비품목록') => {
  try {
    const worker = new Worker(new URL('../workers/excelWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (event) => {
      const { ok, filename: outName, arrayBuffer, message } = event.data || {};
      if (!ok) {
        console.error('엑셀 생성 실패:', message);
        worker.terminate();
        return;
      }
      const blob = new Blob([arrayBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = outName || `${filename}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      worker.terminate();
    };
    worker.postMessage({ data, filename });
  } catch (error) {
    console.error('엑셀 워커 실행 오류:', error);
  }
};

