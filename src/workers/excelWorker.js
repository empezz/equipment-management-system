import * as XLSX from 'xlsx';

// 워커: 메인 스레드에서 데이터/파일명/스타일 요청을 받아 ArrayBuffer로 반환
self.onmessage = (event) => {
  try {
    const { data, filename } = event.data || {};
    const sortedData = Array.isArray(data) ? data.map(item => ({
      '관리번호': item.managementNumber || '',
      '품명': item.itemName || '',
      '규격/모델': item.specification || '',
      '수량': item.quantity || 0,
      '단가': item.unitPrice ? `${Number(item.unitPrice).toLocaleString()}원` : '',
      '취득일자': item.acquisitionDate || '',
      '보관장소': item.storageLocation || '',
      '사용자/비고': item.userNotes || '',
      '사진': item.photo ? '있음' : '없음'
    })) : [];

    const worksheet = XLSX.utils.json_to_sheet(sortedData);
    const workbook = XLSX.utils.book_new();

    const headerStyle = {
      font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 12 },
      fill: { fgColor: { rgb: '4472C4' } },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
      border: {
        top: { style: 'thin', color: { rgb: '000000' } },
        bottom: { style: 'thin', color: { rgb: '000000' } },
        left: { style: 'thin', color: { rgb: '000000' } },
        right: { style: 'thin', color: { rgb: '000000' } }
      }
    };

    if (sortedData.length === 0) {
      const headers = ['관리번호', '품명', '규격/모델', '수량', '단가', '취득일자', '보관장소', '사용자/비고', '사진'];
      headers.forEach((header, index) => {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: index });
        worksheet[cellAddress] = { v: header, s: headerStyle };
      });
      worksheet['!ref'] = 'A1:I1';
    } else {
      const range = XLSX.utils.decode_range(worksheet['!ref']);
      for (let col = range.s.c; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
        if (!worksheet[cellAddress]) worksheet[cellAddress] = { v: '' };
        worksheet[cellAddress].s = headerStyle;
      }
    }

    worksheet['!cols'] = [
      { wch: 15 },
      { wch: 20 },
      { wch: 25 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
      { wch: 25 },
      { wch: 10 }
    ];

    worksheet['!rows'] = [
      { hpt: 25 },
      ...Array(Math.max(sortedData.length, 0)).fill({ hpt: 20 })
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, '비품목록');

    const today = new Date().toISOString().split('T')[0];
    const safeFilename = `${filename || '비품목록'}_${today}.xlsx`;

    const arrayBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
    // ArrayBuffer는 Transferable로 전송
    self.postMessage({ ok: true, filename: safeFilename, arrayBuffer }, [arrayBuffer]);
  } catch (error) {
    self.postMessage({ ok: false, message: error?.message || '엑셀 생성 오류' });
  }
};



