const wrapper = document.querySelector(".wrapper"),
    searchInput = wrapper.querySelector("input"),
    volume = wrapper.querySelector(".word i"),
    infoText = wrapper.querySelector(".info-text"),
    synonyms = wrapper.querySelector(".synonyms .list"),
    removeIcon = wrapper.querySelector(".search span");

let audio;

function data(result, word) {
    if (result.title) {
        wrapper.classList.remove("active");
        infoText.innerHTML = `Can't find the meaning of <span>"${word}"</span>. Please, try another word.`;
        return;
    }

    wrapper.classList.add("active");

    let meaningObj = result[0]?.meanings?.[0] || {};
    let definitions = meaningObj.definitions?.[0] || {};

    let phoneticText = result[0]?.phonetics?.[0]?.text || "";
    let partOfSpeech = meaningObj.partOfSpeech || "";
    let exampleText = definitions.example || "No example available.";
    let synonymsList = definitions.synonyms || [];

    // Update existing styled elements
    document.querySelector(".word p").innerText = result[0]?.word || word;
    document.querySelector(".word span").innerText = `${partOfSpeech} /${phoneticText}/`;
    document.querySelector(".meaning span").innerText = definitions.definition || "No meaning found.";
    document.querySelector(".example span").innerText = exampleText;

    // Handle synonyms with clickable feature
    if (synonymsList.length === 0) {
        synonyms.parentElement.style.display = "none";
    } else {
        synonyms.parentElement.style.display = "block";
        synonyms.innerHTML = "";
        synonymsList.slice(0, 5).forEach((syn, i) => {
            let tag = `<span style="cursor:pointer; color:blue;" onclick="search('${syn}')">${syn}</span>`;
            if (i < synonymsList.length - 1 && i < 4) tag += ", "; // comma between synonyms
            synonyms.insertAdjacentHTML("beforeend", tag);
        });
    }

    // Prepare audio
    if (result[0]?.phonetics?.[0]?.audio) {
        audio = new Audio(result[0].phonetics[0].audio);
    } else {
        audio = null;
    }
}

function search(word) {
    fetchApi(word);
    searchInput.value = word;
}

function fetchApi(word) {
    wrapper.classList.remove("active");
    infoText.style.color = "#000";
    infoText.innerHTML = `Searching the meaning of <span>"${word}"</span>`;

    let url = `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
    fetch(url)
        .then((response) => response.json())
        .then((result) => data(result, word))
        .catch(() => {
            infoText.innerHTML = `Can't find the meaning of <span>"${word}"</span>. Please, try another word.`;
        });
}

searchInput.addEventListener("keyup", (e) => {
    let word = e.target.value.trim();
    if (e.key === "Enter" && word) {
        fetchApi(word);
    }
});

volume.addEventListener("click", () => {
    if (audio) {
        volume.style.color = "#4D59FB";
        audio.play();
        setTimeout(() => {
            volume.style.color = "#999";
        }, 800);
    } else {
        alert("No pronunciation available for this word.");
    }
});

removeIcon.addEventListener("click", () => {
    searchInput.value = "";
    searchInput.focus();
    wrapper.classList.remove("active");
    infoText.style.color = "#9A9A9A";
    infoText.innerHTML = "Type any existing word and press enter to get meaning, example and synonyms";
});
