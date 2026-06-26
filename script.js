/* =====================================================
    Ticket Converter
    Version 1.0
===================================================== */

/* ==========================================
    GLOBAL VARIABLE
========================================== */
document
.getElementById("btnCopy")
.addEventListener("click",copyTable);

const DATETIME_REGEX = /\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/;
const STATE_REGEX = /^(WAIT|ANSWERED|COMPLAIN|CLOSED)$/i;

let ticketData = [];


/* ==========================================
    DOM
========================================== */

const inputData = document.getElementById("inputData");
let convertTimer = null;

const tbody = document.querySelector("#resultTable tbody");

const totalTicket = document.getElementById("totalTicket");

const waitCount = document.getElementById("waitCount");

const answeredCount = document.getElementById("answeredCount");

const complainCount = document.getElementById("complainCount");

const closedCount = document.getElementById("closedCount");


/* ==========================================
    BUTTON
========================================== */

document.getElementById("btnConvert").addEventListener("click", convertTicket);

document.getElementById("btnClear").addEventListener("click", clearData);

document.getElementById("btnPaste").addEventListener("click", pasteClipboard);

document.getElementById("btnCopy").addEventListener("click", copyTable);

inputData.addEventListener("input", function () {

    clearTimeout(convertTimer);

    convertTimer = setTimeout(() => {

        if (inputData.value.trim() !== "") {

            convertTicket();

        }

    }, 300);

});

/* ==========================================
    CONVERT
========================================== */

function convertTicket() {

    const text = inputData.value.trim();

    if (text === "") {

        alert("Paste ticket terlebih dahulu.");

        return;

    }

    ticketData = parseTickets(text);

    ticketData.sort((a, b) => {

    return new Date(b.createDate) - new Date(a.createDate);

    });

    renderTable(ticketData);

    updateStatistic(ticketData);

}


/* ==========================================
    PARSER
========================================== */

function parseTickets(text) {

    const lines = text
        .split("\n")
        .map(x => x.trim())
        .filter(x => x !== "");

    const tickets = [];

    let i = 0;

    while (i < lines.length) {

        if (!lines[i].includes(">")) {
            i++;
            continue;
        }

        // =====================
        // FIREFOX
        // =====================

        if (
            i + 2 < lines.length &&
            STATE_REGEX.test(lines[i + 1]) &&
            lines[i + 2].startsWith("#")
        ) {

            tickets.push(parseFirefox(lines, i));

            i += 3;

            continue;
        }

        // =====================
        // CHROME
        // =====================

        if (
            i + 4 < lines.length &&
            DATETIME_REGEX.test(lines[i + 1]) &&
            STATE_REGEX.test(lines[i + 3]) &&
            lines[i + 4].startsWith("#")
        ) {

            tickets.push(parseChrome(lines, i));

            i += 5;

            continue;
        }

        i++;

    }

    return tickets;

}


/* ==========================================
    PARSER FIREFOX
========================================== */

function parseFirefox(lines, index) {

    const header = lines[index];

    const state = lines[index + 1];

    const ticketLine = lines[index + 2];

    let category = "";

    let subCategory = "";

    let createDate = "";

    let id = "";

    const date = header.match(DATETIME_REGEX);

    if (date) {

        createDate = date[0];

        const before = header.substring(0, date.index).trim();

        const after = header.substring(date.index + createDate.length).trim();

        id = after;

        const split = before.split(">");

        category = split[0].trim();

        subCategory = split[1].trim();

    }

    const ticket = ticketLine.match(/^#(\d+)/);

    return {

        ticket: ticket ? ticket[1] : "",

        id,

        category,

        subCategory,

        state,

        title: ticketLine.replace(/^#\d+/, "").trim(),

        createDate

    };

}


/* ==========================================
    PARSER CHROME
========================================== */

function parseChrome(lines, index) {

    const header = lines[index];

    const createDate = lines[index + 1];

    const id = lines[index + 2];

    const state = lines[index + 3];

    const ticketLine = lines[index + 4];

    const split = header.split(">");

    const category = split[0].trim();

    const subCategory = split[1].trim();

    const ticket = ticketLine.match(/^#(\d+)/);

    return {

        ticket: ticket ? ticket[1] : "",

        id,

        category,

        subCategory,

        state,

        title: ticketLine.replace(/^#\d+/, "").trim(),

        createDate

    };

}

/* ==========================================
    RENDER TABLE
========================================== */

function renderTable(data) {

    tbody.innerHTML = "";

    if (data.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center;">
                    Tidak ada data
                </td>
            </tr>
        `;

        return;

    }

    data.forEach(ticket => {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>${ticket.ticket}</td>

            <td>${ticket.id}</td>

            <td>${ticket.category}</td>

            <td>${ticket.subCategory}</td>

            <td class="${ticket.state.toLowerCase()}">
                ${ticket.state}
            </td>

            <td>${ticket.title}</td>

            <td>${ticket.createDate}</td>

        `;

        tbody.appendChild(row);

        row.ondblclick = async () => {

            const text =
        `Ticket : ${ticket.ticket}

        ID : ${ticket.id}

        Category : ${ticket.category}

        Sub Category : ${ticket.subCategory}

        State : ${ticket.state}

        Title : ${ticket.title}

        Create Date : ${ticket.createDate}`;

            try {

                await navigator.clipboard.writeText(text);

                alert("Ticket berhasil dicopy.");

            } catch (e) {

                alert("Clipboard gagal.");

            }

        };

    });

}


/* ==========================================
    UPDATE STATISTIC
========================================== */

function updateStatistic(data){

    totalTicket.textContent=data.length;

    waitCount.textContent=
        data.filter(x=>x.state==="WAIT").length;

    answeredCount.textContent=
        data.filter(x=>x.state==="ANSWERED").length;

    complainCount.textContent =
        data.filter(x => x.state === "COMPLAIN").length;

    closedCount.textContent=
        data.filter(x=>x.state==="CLOSED").length;

    buildCategoryStatistic(data);

    buildSubCategoryStatistic(data);

}

function buildCategoryStatistic(data){

    const div=document.getElementById("categoryStatistic");

    div.innerHTML="";

    const count={};

    data.forEach(item=>{

        count[item.category]=(count[item.category]||0)+1;

    });

    Object.keys(count)

    .sort()

    .forEach(category=>{

        div.innerHTML+=`

        <div class="stat-item">

            <span>${category}</span>

            <strong>${count[category]}</strong>

        </div>

        `;

    });

}

function buildSubCategoryStatistic(data){

    const div=document.getElementById("subCategoryStatistic");

    div.innerHTML="";

    const count={};

    data.forEach(item=>{

        count[item.subCategory]=(count[item.subCategory]||0)+1;

    });

    Object.keys(count)

    .sort()

    .forEach(sub=>{

        div.innerHTML+=`

        <div class="stat-item">

            <span>${sub}</span>

            <strong>${count[sub]}</strong>

        </div>

        `;

    });

}

/* ==========================================
    SEARCH
========================================== */

document
.getElementById("txtSearch")
.addEventListener("keyup",function(){

    applyFilter();

});


/* ==========================================
    FILTER
========================================== */

document
.getElementById("stateFilter")
.addEventListener("change",function(){

    applyFilter();

});


function applyFilter(){

    const keyword=
        document
        .getElementById("txtSearch")
        .value
        .toLowerCase();

    const state=
        document
        .getElementById("stateFilter")
        .value;

    let result=ticketData;

    // Filter Status

    if(state!=""){

        result=result.filter(x=>x.state===state);

    }

    // Search

    if(keyword!=""){

        result=result.filter(ticket=>{

            return(

                ticket.ticket.toLowerCase().includes(keyword)

                ||

                ticket.id.toLowerCase().includes(keyword)

                ||

                ticket.category.toLowerCase().includes(keyword)

                ||

                ticket.subCategory.toLowerCase().includes(keyword)

                ||

                ticket.title.toLowerCase().includes(keyword)

                ||

                ticket.createDate.toLowerCase().includes(keyword)

            );

        });

    }

    renderTable(result);

}


/* ==========================================
    PASTE CLIPBOARD
========================================== */

async function pasteClipboard() {

    try {

        const text = await navigator.clipboard.readText();

        inputData.value = text;

        convertTicket();

    }
    catch (e) {

        alert("Clipboard tidak dapat diakses.");

    }

}


/* ==========================================
    CLEAR
========================================== */

function clearData(){

    inputData.value="";

    ticketData=[];

    renderTable([]);

    updateStatistic([]);

}

function copyTable(){

    if(ticketData.length==0){

        return;

    }

    let text="";

    text+="Ticket\t";

    text+="ID\t";

    text+="Category\t";

    text+="Sub Category\t";

    text+="State\t";

    text+="Title\t";

    text+="Create Date\n";

    ticketData.forEach(item=>{

        text+=`${item.ticket}\t`;

        text+=`${item.id}\t`;

        text+=`${item.category}\t`;

        text+=`${item.subCategory}\t`;

        text+=`${item.state}\t`;

        text+=`${item.title}\t`;

        text+=`${item.createDate}\n`;

    });

    navigator.clipboard.writeText(text);

    alert("Table berhasil dicopy.\n\nBuka Excel lalu CTRL + V");

}
/* ==========================================
    INIT
========================================== */

renderTable([]);

updateStatistic([]);