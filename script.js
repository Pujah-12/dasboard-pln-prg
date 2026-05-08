fetch('data.csv')
  .then(res => {
    if (!res.ok) throw new Error("CSV tidak ditemukan!");
    return res.text();
  })
  .then(data => {

    const rows = data.trim().split('\n');
    const headers = rows[0].split(';');

    let bulan = {}, ulp = {}, petugas = {}, phasa = {}, tanggalPetugas = {};

    let thead = document.querySelector("#dataTable thead");
    let tbody = document.querySelector("#dataTable tbody");

    // HEADER
    let headRow = "<tr>";
    headers.forEach(h => headRow += `<th>${h}</th>`);
    headRow += "</tr>";
    thead.innerHTML = headRow;

    rows.slice(1).forEach(row => {
      let cols = row.split(';');
      if (cols.length < 9) return;

      let BULAN = cols[6]?.trim();
      let ULP = cols[1]?.trim();
      let PETUGAS = cols[8]?.trim();
      let PHASA = cols[7]?.trim();
      let TANGGAL = cols[5]?.trim();

      // FORMAT TANGGAL
      let parts = TANGGAL.split('/');
      if (parts.length === 3) {
        TANGGAL = `${parts[0].padStart(2,'0')}/${parts[1].padStart(2,'0')}/${parts[2]}`;
      }

      // HITUNG
      bulan[BULAN] = (bulan[BULAN] || 0) + 1;
      ulp[ULP] = (ulp[ULP] || 0) + 1;
      petugas[PETUGAS] = (petugas[PETUGAS] || 0) + 1;
      phasa[PHASA] = (phasa[PHASA] || 0) + 1;

      if (!tanggalPetugas[TANGGAL]) tanggalPetugas[TANGGAL] = {};
      if (!tanggalPetugas[TANGGAL][PETUGAS]) tanggalPetugas[TANGGAL][PETUGAS] = 0;
      tanggalPetugas[TANGGAL][PETUGAS]++;

      // TABLE
      let tr = "<tr>";
      cols.forEach(c => tr += `<td>${c}</td>`);
      tr += "</tr>";
      tbody.innerHTML += tr;
    });

    // SORT TANGGAL
    let sortedTanggal = Object.keys(tanggalPetugas).sort((a, b) => {
      let [d1,m1,y1] = a.split('/');
      let [d2,m2,y2] = b.split('/');
      return new Date(`${y1}-${m1}-${d1}`) - new Date(`${y2}-${m2}-${d2}`);
    });

    let dataTanggal = [], namaPetugas = [];

    sortedTanggal.forEach(tgl => {
      let data = tanggalPetugas[tgl];
      let max = 0, nama = "";
      for (let p in data) {
        if (data[p] > max) {
          max = data[p];
          nama = p;
        }
      }
      dataTanggal.push(max);
      namaPetugas.push(nama);
    });

    // WARNA OTOMATIS
    function getColors(n) {
      let base = ['#ff6384','#36a2eb','#ffce56','#4bc0c0','#9966ff','#ff9f40','#8dd17e'];
      return Array.from({length:n}, (_,i)=>base[i%base.length]);
    }

    function createChart(id,label,obj,type='bar'){
      new Chart(document.getElementById(id),{
        type:type,
        data:{
          labels:Object.keys(obj),
          datasets:[{
            label:label,
            data:Object.values(obj),
            backgroundColor:getColors(Object.keys(obj).length)
          }]
        },
        options:{responsive:true}
      });
    }

    createChart('chartBulan','Per Bulan',bulan);
    createChart('chartULP','Per ULP',ulp);
    createChart('chartPetugas','Per Petugas',petugas);

    new Chart(document.getElementById('chartPhasa'),{
      type:'pie',
      data:{
        labels:Object.keys(phasa),
        datasets:[{
          data:Object.values(phasa),
          backgroundColor:getColors(Object.keys(phasa).length)
        }]
      }
    });

    new Chart(document.getElementById('chartTanggal'),{
      type:'bar',
      data:{
        labels:sortedTanggal,
        datasets:[{
          label:'Aktivitas',
          data:dataTanggal,
          backgroundColor:getColors(dataTanggal.length),
          petugas:namaPetugas
        }]
      },
      options:{
        plugins:{
          tooltip:{
            callbacks:{
              label:(ctx)=>`${ctx.dataset.petugas[ctx.dataIndex]} (${ctx.raw})`
            }
          }
        }
      }
    });

  })
  .catch(err => {
    alert("ERROR: data.csv tidak terbaca!");
    console.error(err);
  });

// SEARCH
function searchTable(){
  let input=document.getElementById("searchInput").value.toLowerCase();
  document.querySelectorAll("#dataTable tbody tr").forEach(row=>{
    row.style.display=row.innerText.toLowerCase().includes(input)?"":"none";
  });
}