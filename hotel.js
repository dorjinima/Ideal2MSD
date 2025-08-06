document.addEventListener("DOMContentLoaded", () => {
  const hotelForm = document.getElementById("hotel-form");
  const addHotelBtn = document.getElementById("hotel-add-btn");
  const cancelBtn = document.getElementById("hotel-cancel-btn");
  const saveBtn = document.getElementById("hotel-save-btn");
  const tableBody = document.getElementById("hotel-saved-table-body");
  const hotelTable = tableBody.closest("table");
  const rateTableBody = document.querySelector(".hotel-rate-table tbody");

  let hotelData = JSON.parse(localStorage.getItem("hotelData")) || [];

  // Show form
  addHotelBtn.addEventListener("click", () => {
    hotelForm.style.display = "block";
    hotelTable.style.display = "none";
    document.querySelector(
      "input[name='rateCategory'][value='Regional']"
    ).checked = true;
  });

  cancelBtn.addEventListener("click", () => {
    hotelForm.reset();
    hotelForm.style.display = "none";
    hotelTable.style.display = "table";
  });

  // Add Email/Phone row logic
  window.addEmailRow = window.addPhoneRow = () => {
    const container = event.target.closest(".hotel-group");
    const row = event.target.closest(".hotel-row");
    const clone = row.cloneNode(true);
    clone.querySelectorAll("input").forEach((input) => (input.value = ""));
    container.appendChild(clone);
  };

  window.removeRow = (el) => {
    const parent = el.closest(".hotel-group");
    const rows = parent.querySelectorAll(".hotel-row");
    if (rows.length > 1) el.closest(".hotel-row").remove();
  };

  // Rate category handler
  document
    .querySelectorAll("input[name='rateCategory']")
    .forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        const table = document.querySelector(".hotel-rate-table tbody");
        const category = checkbox.value;

        if (checkbox.checked) {
          const headingRow = document.createElement("tr");
          headingRow.classList.add("rate-category-heading");
          headingRow.setAttribute("data-category", category);
          headingRow.innerHTML = `<td colspan="100%" style="background:#f0f0f0;font-weight:bold;">${category} Rates</td>`;
          table.appendChild(headingRow);

          const baseRow = table.querySelector("tr:not(.rate-category-heading)");
          if (baseRow) {
            const clone = baseRow.cloneNode(true);
            clone
              .querySelectorAll("input, textarea")
              .forEach((input) => (input.value = ""));
            clone.setAttribute("data-category", category);
            table.appendChild(clone);
          }
        } else {
          document
            .querySelectorAll(`tr[data-category="${category}"]`)
            .forEach((row) => row.remove());
        }
      });
    });

  // Save logic
  saveBtn.addEventListener("click", (e) => {
    e.preventDefault();

    const name = document.getElementById("hotelName1").value.trim();
    const location = document.getElementById("hotelLocation2").value;
    const tcb = document.getElementById("hotelTCB4").value;

    const emails = Array.from(
      document.querySelectorAll("input[name='email[]']")
    )
      .map((input) => input.value.trim())
      .filter(Boolean);
    const phones = Array.from(
      document.querySelectorAll("input[name='phone[]']")
    )
      .map((input) => input.value.trim())
      .filter(Boolean);

    if (!name || !location || !tcb) {
      alert("Please fill Hotel Name, Location, and TCB Rating.");
      return;
    }

    const rateRows = [];
    rateTableBody.querySelectorAll("tr").forEach((tr) => {
      const isHeading = tr.classList.contains("rate-category-heading");
      const row = { isHeading };
      if (isHeading) {
        row.title = tr.textContent.trim();
        row.category = tr.getAttribute("data-category");
      } else {
        row.category = tr.getAttribute("data-category");
        row.cells = Array.from(tr.querySelectorAll("input, textarea")).map(
          (input) => input.value
        );
      }
      rateRows.push(row);
    });

    hotelData.push({
      name,
      location,
      tcb,
      emails,
      phones,
      rateRows,
    });

    localStorage.setItem("hotelData", JSON.stringify(hotelData));
    hotelForm.reset();
    hotelForm.style.display = "none";
    hotelTable.style.display = "table";
    renderTable();
  });

  // Render
  function renderTable() {
    tableBody.innerHTML = "";
    hotelData.forEach((data, i) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${i + 1}</td>
        <td>${data.name}</td>
        <td>${data.phones.join("<br>")}</td>
        <td>${data.tcb}</td>
        <td>${data.location}</td>
        <td>${data.emails.join("<br>")}</td>
        <td><button onclick="viewHotel(${i})">View</button></td>
      `;
      tableBody.appendChild(row);
    });
  }

  // View data instead of Edit
  window.viewHotel = (index) => {
    const data = hotelData[index];

    document.getElementById("hotelName1").value = data.name;
    document.getElementById("hotelLocation2").value = data.location;
    document.getElementById("hotelTCB4").value = data.tcb;

    const emailInputs = document.querySelectorAll("input[name='email[]']");
    emailInputs.forEach((input, i) => {
      input.value = data.emails[i] || "";
    });

    const phoneInputs = document.querySelectorAll("input[name='phone[]']");
    phoneInputs.forEach((input, i) => {
      input.value = data.phones[i] || "";
    });

    // Clear existing rate table rows
    rateTableBody.innerHTML = "";

    // Rebuild rate table
    data.rateRows.forEach((row) => {
      const tr = document.createElement("tr");
      if (row.isHeading) {
        tr.classList.add("rate-category-heading");
        tr.setAttribute("data-category", row.category);
        tr.innerHTML = `<td colspan="100%" style="background:#f0f0f0;font-weight:bold;">${row.title}</td>`;
      } else {
        const empty1 = document.createElement("td");
        const empty2 = document.createElement("td");
        empty1.style.backgroundColor = "white";
        empty2.style.backgroundColor = "white";
        empty1.style.border = "none";
        empty2.style.border = "none";
        tr.appendChild(empty1);
        tr.appendChild(empty2);

        row.cells.forEach((value) => {
          const td = document.createElement("td");
          const input = document.createElement("input");
          input.type = "text";
          input.value = value;
          input.readOnly = true;
          td.appendChild(input);
          tr.appendChild(td);
        });
      }
      rateTableBody.appendChild(tr);
    });

    hotelForm.style.display = "block";
    hotelTable.style.display = "none";
  };

  renderTable();
});

// Add rate row logic (with delete button)
function addRateRow() {
  const table = document.querySelector(".hotel-rate-table tbody");
  const firstRow = table.querySelector("tr");
  const originalCells = firstRow.querySelectorAll("td");
  const newRow = document.createElement("tr");

  for (let i = 0; i < 2; i++) {
    const td = document.createElement("td");
    td.innerHTML = "";
    td.style.backgroundColor = "white";
    td.style.border = "none";
    newRow.appendChild(td);
  }

  for (let i = 2; i < originalCells.length; i++) {
    const newCell = originalCells[i].cloneNode(true);
    newCell
      .querySelectorAll("input, textarea")
      .forEach((input) => (input.value = ""));
    newRow.appendChild(newCell);
  }

  const removeTd = document.createElement("td");
  const removeBtn = document.createElement("button");
  removeBtn.innerHTML = "&#x2716;";
  removeBtn.style.background = "#dc3545";
  removeBtn.style.color = "white";
  removeBtn.style.border = "none";
  removeBtn.style.padding = "4px 8px";
  removeBtn.style.borderRadius = "4px";
  removeBtn.style.cursor = "pointer";
  removeBtn.title = "Remove this row";
  removeBtn.onclick = () => newRow.remove();
  removeTd.appendChild(removeBtn);
  newRow.appendChild(removeTd);

  table.appendChild(newRow);
}

function addRateRow() {
  const table = document.querySelector(".hotel-rate-table tbody");
  const firstRow = table.querySelector("tr");

  // Get all cells from the first row starting from cell index 2 (Room Type onward)
  const originalCells = firstRow.querySelectorAll("td");

  // Create a new row
  const newRow = document.createElement("tr");

  // Add two empty <td> as placeholders for From and To date columns with white background and no border
  for (let i = 0; i < 2; i++) {
    const emptyTd = document.createElement("td");
    emptyTd.innerHTML = "";  // completely blank
    emptyTd.style.backgroundColor = "white"; // or your preferred bg color
    emptyTd.style.border = "none";
    newRow.appendChild(emptyTd);
  }

  // Loop through cells from index 2 (skip first two date cells)
  for (let i = 2; i < originalCells.length; i++) {
    // Clone each cell
    const newCell = originalCells[i].cloneNode(true);
    // Clear input/textarea values inside the cloned cell
    newCell.querySelectorAll("input, textarea").forEach(input => (input.value = ""));
    newRow.appendChild(newCell);
  }

  // Add a new cell for the remove button (last column)
  const removeTd = document.createElement("td");
  removeTd.style.textAlign = "center";

  // Create remove button as icon (e.g., ×)
  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.innerHTML = "&#x2716;"; // ✖
  removeBtn.title = "Remove this rate row";
  removeBtn.style.background = "#dc3545"; // red color
  removeBtn.style.color = "white";
  removeBtn.style.border = "none";
  removeBtn.style.padding = "4px 8px";
  removeBtn.style.borderRadius = "4px";
  removeBtn.style.cursor = "pointer";
  removeBtn.style.fontWeight = "bold";
  removeBtn.style.fontSize = "16px";
  removeBtn.addEventListener("click", () => {
    newRow.remove();
  });

  removeTd.appendChild(removeBtn);
  newRow.appendChild(removeTd);

  // Append the new row with reduced columns to the tbody
  table.appendChild(newRow);
}