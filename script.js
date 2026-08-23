// ============================================================
// BDIX SERVER CHECKER - REALTIME SCRIPT
// ============================================================

// Backend API
const API_URL =
    "https://bdix-server-checker-backend.vercel.app/api/check-servers";


// ============================================================
// SERVER LIST
// ============================================================

const servers = [
    {
        name: "নেক্সট যে এস দেখলে আপনি পাগল হয়ে জাবেন।",
        type: "Internet",
        url: "http://172.16.50.4"
    },
    {
        name: "Hello Ashraful",
        type: "FTP",
        url: "https://server3.ftpbd.net"
    },
    {
        name: "khela holo code ar khela",
        type: "Social",
        url: "http://103.96.104.6"
    },
    {
        name: "Unknow",
        type: "FTP",
        url: "https://ctgmovies.com"
    }
];


// ============================================================
// GET ELEMENTS
// ============================================================

const startBtn =
    document.getElementById("startBtn");

const liveCheck =
    document.getElementById("liveCheck");

const currentServerName =
    document.getElementById("currentServerName");

const currentServerUrl =
    document.getElementById("currentServerUrl");

const progressText =
    document.getElementById("progressText");

const progressPercent =
    document.getElementById("progressPercent");

const progressBar =
    document.getElementById("progressBar");

const errorMessage =
    document.getElementById("errorMessage");

const totalCount =
    document.getElementById("totalCount");

const passedCount =
    document.getElementById("passedCount");

const failedCount =
    document.getElementById("failedCount");

const pendingCount =
    document.getElementById("pendingCount");

const passedTable =
    document.getElementById("passedTable");

const failedTable =
    document.getElementById("failedTable");


// ============================================================
// STATE
// ============================================================

let passedIndex = 0;
let failedIndex = 0;

let isTesting = false;


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


// ============================================================
// FORMAT NUMBER
// ============================================================

function formatNumber(value) {

    if (
        value === null ||
        value === undefined ||
        Number.isNaN(Number(value))
    ) {
        return "-";
    }

    return Number(value).toLocaleString();
}


// ============================================================
// SAFE URL
// ============================================================

function getSafeURL(url) {

    if (!url) {
        return "#";
    }

    try {

        const parsed =
            new URL(url);

        if (
            parsed.protocol === "http:" ||
            parsed.protocol === "https:"
        ) {
            return parsed.href;
        }

        return "#";

    } catch {

        return "#";
    }
}


// ============================================================
// RESET UI
// ============================================================

function resetUI() {

    passedIndex = 0;

    failedIndex = 0;


    totalCount.textContent =
        formatNumber(servers.length);

    passedCount.textContent =
        "0";

    failedCount.textContent =
        "0";

    pendingCount.textContent =
        formatNumber(servers.length);


    progressText.textContent =
        "Ready to test";

    progressPercent.textContent =
        "0%";

    progressBar.style.width =
        "0%";


    currentServerName.textContent =
        "Waiting...";

    currentServerUrl.textContent =
        "-";


    liveCheck.classList.remove(
        "active"
    );


    errorMessage.classList.remove(
        "show"
    );

    errorMessage.textContent =
        "";


    passedTable.innerHTML = `
        <tr>
            <td
                colspan="5"
                class="empty"
            >
                No passed servers yet.
            </td>
        </tr>
    `;


    failedTable.innerHTML = `
        <tr>
            <td
                colspan="5"
                class="empty"
            >
                No failed servers yet.
            </td>
        </tr>
    `;
}


// ============================================================
// SHOW ERROR
// ============================================================

function showError(message) {

    errorMessage.textContent =
        message ||
        "Something went wrong.";

    errorMessage.classList.add(
        "show"
    );
}


// ============================================================
// UPDATE STATS
// ============================================================

function updateStats(data) {

    if (!data) {
        return;
    }


    if (
        data.total !== undefined
    ) {
        totalCount.textContent =
            formatNumber(data.total);
    }


    if (
        data.open !== undefined
    ) {
        passedCount.textContent =
            formatNumber(data.open);
    }


    if (
        data.failed !== undefined
    ) {
        failedCount.textContent =
            formatNumber(data.failed);
    }


    if (
        data.pending !== undefined
    ) {
        pendingCount.textContent =
            formatNumber(data.pending);
    }
}


// ============================================================
// UPDATE PROGRESS
// ============================================================

function updateProgress(
    current,
    total,
    progress
) {

    const safeTotal =
        Number(total) || servers.length;

    const safeCurrent =
        Number(current) || 0;


    let percentage;


    if (
        progress !== undefined &&
        progress !== null
    ) {

        percentage =
            Number(progress);

    } else {

        percentage =
            safeTotal > 0
                ? Math.round(
                    (
                        safeCurrent /
                        safeTotal
                    ) * 100
                )
                : 0;
    }


    // Keep percentage between 0 and 100
    percentage =
        Math.max(
            0,
            Math.min(
                100,
                percentage
            )
        );


    progressBar.style.width =
        `${percentage}%`;

    progressPercent.textContent =
        `${percentage}%`;


    progressText.textContent =
        `Checking ${safeCurrent} / ${safeTotal}`;
}


// ============================================================
// SHOW CURRENT SERVER
// ============================================================

function showCurrentServer(data) {

    liveCheck.classList.add(
        "active"
    );


    currentServerName.textContent =
        data.name ||
        "Unknown";


    currentServerUrl.textContent =
        data.url ||
        "-";
}


// ============================================================
// CLEAR EMPTY PASSED
// ============================================================

function clearPassedEmpty() {

    const empty =
        passedTable.querySelector(
            ".empty"
        );

    if (empty) {
        passedTable.innerHTML = "";
    }
}


// ============================================================
// CLEAR EMPTY FAILED
// ============================================================

function clearFailedEmpty() {

    const empty =
        failedTable.querySelector(
            ".empty"
        );

    if (empty) {
        failedTable.innerHTML = "";
    }
}


// ============================================================
// ADD PASSED SERVER
// ============================================================

function addPassedServer(server) {

    clearPassedEmpty();


    passedIndex++;


    const url =
        getSafeURL(server.url);


    const row =
        document.createElement("tr");


    row.innerHTML = `

        <td>
            ${passedIndex}
        </td>

        <td>

            <div class="server-name">
                ${escapeHTML(
        server.name ||
        "Unknown"
    )}
            </div>

            <span class="server-type">
                ${escapeHTML(
        server.type ||
        "Unknown"
    )}
            </span>

            <span class="server-url">
                ${escapeHTML(
        server.url ||
        "-"
    )}
            </span>

        </td>

        <td>

            <span
                class="status status-passed"
            >
                OPEN
            </span>

        </td>

        <td>

            ${server.responseTime !==
            null &&
            server.responseTime !==
            undefined
            ? `${formatNumber(
                server.responseTime
            )} ms`
            : "-"
        }

        </td>

        <td>

            ${url !== "#"
            ? `
                        <button
                            type="button"
                            class="view-btn"
                            data-url="${escapeHTML(
                url
            )}"
                        >
                            View
                        </button>
                    `
            : "-"
        }

        </td>
    `;


    passedTable.appendChild(row);
}


// ============================================================
// ADD FAILED SERVER
// ============================================================

function addFailedServer(server) {

    clearFailedEmpty();


    failedIndex++;


    const url =
        getSafeURL(server.url);


    const reason =
        server.error ||
        server.message ||
        "Server is not accessible";


    const statusCode =
        server.statusCode !==
            null &&
            server.statusCode !==
            undefined
            ? server.statusCode
            : "-";


    const row =
        document.createElement("tr");


    row.innerHTML = `

        <td>
            ${failedIndex}
        </td>

        <td>

            <div class="server-name">
                ${escapeHTML(
        server.name ||
        "Unknown"
    )}
            </div>

            <span class="server-type">
                ${escapeHTML(
        server.type ||
        "Unknown"
    )}
            </span>

            <span class="server-url">
                ${escapeHTML(
        server.url ||
        "-"
    )}
            </span>

        </td>

        <td>

            <span
                class="status status-failed"
            >
                FAILED
            </span>

        </td>

        <td>

            <div
                style="
                    max-width:350px;
                    white-space:normal;
                    line-height:1.5;
                "
            >

                ${escapeHTML(reason)}

                <br>

                <small
                    style="
                        color:#64748b;
                    "
                >
                    Status Code:
                    ${escapeHTML(
        statusCode
    )}
                </small>

                ${server.responseTime !==
            null &&
            server.responseTime !==
            undefined
            ? `
                            <br>

                            <small
                                style="
                                    color:#64748b;
                                "
                            >
                                Response:
                                ${formatNumber(
                server.responseTime
            )} ms
                            </small>
                        `
            : ""
        }

            </div>

        </td>

        <td>

            ${url !== "#"
            ? `
                        <button
                            type="button"
                            class="view-btn"
                            data-url="${escapeHTML(
                url
            )}"
                        >
                            View
                        </button>
                    `
            : "-"
        }

        </td>

    `;


    failedTable.appendChild(row);
}


// ============================================================
// HANDLE CHECKING EVENT
// ============================================================

function handleChecking(data) {

    showCurrentServer(data);


    updateProgress(
        data.completed || 0,
        data.total || servers.length,
        data.progress || 0
    );


    updateStats(data);


    progressText.textContent =
        `Checking ${data.current || 1
        } / ${data.total ||
        servers.length
        } — ${data.name ||
        "Unknown"
        }`;
}


// ============================================================
// HANDLE RESULT EVENT
// ============================================================

function handleResult(data) {

    if (!data) {
        return;
    }


    const result =
        data.result;


    if (!result) {
        return;
    }


    // Update counters
    updateStats(data);


    // Update progress
    updateProgress(
        data.completed,
        data.total,
        data.progress
    );


    // Add to correct table
    if (
        result.accessible === true
    ) {

        addPassedServer(
            result
        );

    } else {

        addFailedServer(
            result
        );
    }


    // Show completed server
    currentServerName.textContent =
        result.name ||
        "Unknown";


    currentServerUrl.textContent =
        result.url ||
        "-";


    progressText.textContent =
        `Completed ${data.completed
        } / ${data.total
        } — ${result.name ||
        "Unknown"
        }`;
}


// ============================================================
// HANDLE COMPLETE EVENT
// ============================================================

function handleComplete(data) {

    updateStats(data);


    progressBar.style.width =
        "100%";

    progressPercent.textContent =
        "100%";


    progressText.textContent =
        `Test completed — ${data.open || 0
        } passed, ${data.failed || 0
        } failed`;


    pendingCount.textContent =
        "0";


    liveCheck.classList.remove(
        "active"
    );
}


// ============================================================
// HANDLE ERROR EVENT
// ============================================================

function handleServerError(data) {

    const message =
        data?.message ||
        data?.error ||
        "Server checking failed.";


    showError(message);


    progressText.textContent =
        "Testing failed";


    liveCheck.classList.remove(
        "active"
    );
}


// ============================================================
// PROCESS STREAM EVENT
// ============================================================

function processEvent(data) {

    if (!data) {
        return;
    }


    console.log(
        "API EVENT:",
        data
    );


    switch (data.type) {

        case "start":

            updateStats(data);

            progressBar.style.width =
                "0%";

            progressPercent.textContent =
                "0%";

            progressText.textContent =
                `Starting test — ${data.total || 0
                } servers`;

            break;


        case "checking":

            handleChecking(
                data
            );

            break;


        case "result":

            handleResult(
                data
            );

            break;


        case "complete":

            handleComplete(
                data
            );

            break;


        case "error":

            handleServerError(
                data
            );

            break;


        default:

            console.warn(
                "Unknown event type:",
                data.type
            );
    }
}


// ============================================================
// READ STREAM
// ============================================================

async function readStream(
    response
) {

    if (!response.body) {

        throw new Error(
            "Streaming is not supported by this browser."
        );
    }


    const reader =
        response.body.getReader();


    const decoder =
        new TextDecoder(
            "utf-8"
        );


    let buffer = "";


    while (true) {

        const {
            value,
            done
        } =
            await reader.read();


        if (done) {
            break;
        }


        buffer +=
            decoder.decode(
                value,
                {
                    stream: true
                }
            );


        // SSE events are separated by blank line
        const events =
            buffer.split(
                "\n\n"
            );


        // Last item may be incomplete
        buffer =
            events.pop() || "";


        for (
            const event of events
        ) {

            processSSEEvent(
                event
            );
        }
    }


    // Process remaining buffer
    if (
        buffer.trim()
    ) {

        processSSEEvent(
            buffer
        );
    }
}


// ============================================================
// PROCESS ONE SSE EVENT
// ============================================================

function processSSEEvent(
    event
) {

    if (!event) {
        return;
    }


    const lines =
        event.split("\n");


    let dataString = "";


    for (
        const line of lines
    ) {

        if (
            line.startsWith(
                "data:"
            )
        ) {

            dataString +=
                line
                    .slice(5)
                    .trim();
        }
    }


    if (!dataString) {
        return;
    }


    try {

        const data =
            JSON.parse(
                dataString
            );


        processEvent(
            data
        );

    } catch (error) {

        console.error(
            "Invalid SSE data:",
            dataString,
            error
        );
    }
}


// ============================================================
// START SERVER TEST
// ============================================================

async function checkServers() {

    // Prevent double click
    if (isTesting) {
        return;
    }


    isTesting = true;


    // Disable button
    startBtn.disabled = true;

    startBtn.textContent =
        "Testing Servers...";


    // Reset everything
    resetUI();


    // Show live box
    liveCheck.classList.add("active");

    currentServerName.textContent =
        "Preparing server check...";

    currentServerUrl.textContent =
        "Please wait...";

    progressText.textContent =
        "Starting server check...";


    try {

        // ====================================================
        // API REQUEST
        // ====================================================

        const response =
            await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Accept":
                            "text/event-stream"
                    },

                    body:
                        JSON.stringify({
                            servers:
                                servers
                        })
                }
            );


        // ====================================================
        // HTTP ERROR
        // ====================================================

        if (!response.ok) {

            let message =
                `HTTP Error ${response.status}`;


            try {

                const text =
                    await response.text();

                if (text) {
                    message =
                        text;
                }

            } catch {
                // Ignore
            }


            throw new Error(
                message
            );
        }


        // ====================================================
        // READ STREAM
        // ====================================================

        await readStream(
            response
        );


        // ====================================================
        // STREAM FINISHED
        // ====================================================

        if (isTesting) {

            const currentWidth =
                parseFloat(
                    progressBar
                        .style
                        .width
                        .replace(
                            "%",
                            ""
                        )
                ) || 0;


            // Only mark complete if backend
            // actually sent 100%
            if (
                currentWidth >= 100
            ) {

                progressText.textContent =
                    "Test completed";

            } else {

                progressText.textContent =
                    "Connection closed";
            }
        }


    } catch (error) {

        console.error(
            "Server check error:",
            error
        );


        showError(
            error.message ||
            "Unable to connect to backend."
        );


        progressText.textContent =
            "Testing failed";


        liveCheck.classList.remove(
            "active"
        );


    } finally {

        isTesting = false;


        startBtn.disabled = false;

        startBtn.textContent =
            "Test Servers";
    }
}


// ============================================================
// VIEW BUTTON
// ============================================================

document.addEventListener(
    "click",
    function (event) {

        const button =
            event.target.closest(
                ".view-btn"
            );


        if (!button) {
            return;
        }


        const url =
            button.dataset.url;


        if (
            !url ||
            url === "#"
        ) {
            return;
        }


        window.open(
            url,
            "_blank",
            "noopener,noreferrer"
        );
    }
);


// ============================================================
// START BUTTON
// ============================================================

if (startBtn) {

    startBtn.addEventListener(
        "click",
        checkServers
    );

}


// ============================================================
// INITIALIZE
// ============================================================

resetUI();






