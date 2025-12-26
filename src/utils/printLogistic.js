export const printLogistic = (items, currency) => {
  const win = window.open("", "_blank");

  win.document.write(`
    <html>
      <head>
        <title>Print Logistic</title>
        <style>
          body { font-family: Arial; padding: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td {
            border: 1px solid #333;
            padding: 8px;
            font-size: 12px;
          }
          th { background: #f3f3f3; }
        </style>
      </head>
      <body>
        <h2>Logistic</h2>
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama</th>
              <th>Harga</th>
              <th>Qty</th>
              <th>Sub Total</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (i, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td>${i.name}</td>
                  <td>${currency} ${Number(i.price).toLocaleString()}</td>
                  <td>${i.qty}</td>
                  <td>${currency} ${(i.price * i.qty).toLocaleString()}</td>
                </tr>
              `
              )
              .join("")}
          </tbody>
        </table>
      </body>
    </html>
  `);

  win.document.close();
  win.print();
};
