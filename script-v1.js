let inputData = [];
let product = {name: "", vendor: "", variants: [{attributes: "", barcode: "", price: ""}]}

function createOptionBlock() {
    const block = document.createElement("div");
    block.className = "option-block";

    block.innerHTML = `
        <div>
          <div class="label">Option name</div>
          <input type="text" class="option-name" placeholder="Color" />
        </div>
        <div class="label">Option values</div>
        <div class="option-values">
          <input type="text" class="option-value" placeholder="Green" />
        </div>
        <div class="option-buttons">
          <button class="delete-btn" type="button">Delete</button>
          <button class="done-btn">Done</button>
        </div>
      `;

    // Auto-expand when typing in the last value field
    const valuesContainer = block.querySelector(".option-values");
    let lastUniqueValue = "";
    valuesContainer.addEventListener("input", (e) => {
        const inputs = valuesContainer.querySelectorAll(".option-value");
        const last = inputs[inputs.length - 1];
        const isUnique = isInputUnique(inputs, e.target);
        if (e.target === last && last.value.trim() !== "" && isUnique) {
            const newInput = document.createElement("input");
            newInput.type = "text";
            newInput.placeholder = "Add another value";
            newInput.className = "option-value";
            valuesContainer.appendChild(newInput);
        }

        // Toggle duplication error message
        const duplicationErrorBlock = block.querySelector(".duplication-error-message");
        if (isUnique) {
            if (e.target.value.trim().length !== 0) {
                lastUniqueValue = e.target.value;
            }
            if (duplicationErrorBlock) {
                duplicationErrorBlock.remove();
            }

        } else if (!isUnique) {
            if (duplicationErrorBlock) {
                const p = duplicationErrorBlock.querySelector("p");
                p.innerText = "You've already used the option value \"" + e.target.value + "\".";
            } else {
                renderDuplicationErrorMessage(block, e.target);
            }
        }

        if (!document.getElementById("variant-block")) {
            document.getElementById("variantsContainer").appendChild(createVariantsBlock());
        }

        // Add a variant list
        if (isUnique) {
            handleVariants();
        }
    });

    // Keep the last valid input value if focus changes and target is duplicated
    valuesContainer.addEventListener("focusout", (e) => {
        const inputs = valuesContainer.querySelectorAll(".option-value");
        const isUnique = isInputUnique(inputs, e.target);
        const duplicationErrorBlock = block.querySelector(".duplication-error-message");
        if (!isUnique || e.target.value.trim().length === 0) {
            e.target.value = lastUniqueValue;
            handleVariants();
        }
        lastUniqueValue = "";
        if (duplicationErrorBlock) {
            duplicationErrorBlock.remove();
        }
    });
    valuesContainer.addEventListener("focusin", (e) => {
        if (e.target.value.length > 0) {
            lastUniqueValue = e.target.value;
        }
    });

    // Auto-remove when pressing backspace in an empty field
    valuesContainer.addEventListener("keydown", (e) => {
        const inputs = valuesContainer.querySelectorAll(".option-value");
        const last = inputs[inputs.length - 1];
        if (e.code === "Enter" && e.target !== last) {
            e.target.nextElementSibling.focus();
        } else if (e.code === "Backspace" && e.target.value === "" && e.target !== inputs[0]) {
            e.preventDefault();
            e.target.previousElementSibling.focus();
            if (e.target !== last) {
                valuesContainer.removeChild(e.target);
                handleVariants();
            }
        }
    });

    // Delete block
    block.querySelector(".delete-btn").addEventListener("click", (e) => {
        block.remove();
        if (document.getElementById("addOption").hidden) {
            document.getElementById("addOption").hidden = false;
        }
    });

    return block;
}

function createVariantsBlock() {
    const block = document.createElement("div");
    block.id = "variant-block";

    block.innerHTML = `
        <div id="variants-header">
            <input type="checkbox">
            <div>
                <span>Variant</span>
                <div>
                    <button type="button">Collapse all</button>
                    <button type="button">Expand all</button>
                </div>
            </div>
            <span>Price</span>
            <span>Available</span>
        </div>
        <div id="variants-body"></div>
      `;

    document.querySelector(".delete-btn").addEventListener("click", (e) => {
        if (!document.querySelector(".option-block")) {
            block.remove();
        }
    });

    return block;
}
// Adds and updates variants on each input
function handleVariants() {
    inputData = [];
    const optionBlocks1 = document.querySelectorAll(".option-name");
    const optionBlocks2 = document.querySelectorAll(".option-values");
    for (let i = 0; i < optionBlocks1.length; i++) {
        inputData.push({name: optionBlocks1[i].value, values: []})
        let children = optionBlocks2[i].children;
        for (let j = 0; j < children.length; j++) {
            if (children[j].value.trim() !== "") {
                inputData[i].values.push({value: children[j].value});
            }
        }
    }

    let combinedInputData = [];
    let temp_array = [];
    for (let i = 0; i < inputData[0].values.length; i++) {
        temp_array = [];
        if (inputData[1]) {
            for (let j = 0; j < inputData[1].values.length; j++) {
                if (inputData[2]) {
                    for (let k = 0; k < inputData[2].values.length; k++) {
                        temp_array.push(inputData[0].values[i].value + " / " + inputData[1].values[j].value + " / " + inputData[2].values[k].value);
                    }
                } else {
                    temp_array.push(inputData[0].values[i].value + " / " + inputData[1].values[j].value);
                }
            }
        } else {
            temp_array.push(inputData[0].values[i].value);
        }
        combinedInputData.push(temp_array);
    }
    const variantsBody = document.getElementById("variants-body");
    variantsBody.innerHTML = ``;

    // Not handled behavior of missing value in the first option block and start with the second. It adds nothing. The Solution is to render a next option block only if the first option value is inserted.

    for (let i = 0; i < combinedInputData.length; i++) {
        variantsBody.appendChild(renderVariants(i, combinedInputData));

        if (inputData.length > 1) {
            for (let j = 0; j < combinedInputData[i].length; j++) {
                variantsBody.appendChild(renderVariants(i, combinedInputData, j));
            }
        }
    }
    console.log(inputData);
    console.log(combinedInputData);
    for (let i = 0; i < combinedInputData; i++) {
        for (let j = 0; j < combinedInputData[i].length; j++) {
            product["variants"][i].attributes = combinedInputData[i][j];
        }

    }
    console.log(product);
}

// Initial option block render
const optionsContainer = document.getElementById("optionsContainer");
optionsContainer.appendChild(createOptionBlock());

// Add another option
document.getElementById("addOption").addEventListener("click", () => {
    optionsContainer.appendChild(createOptionBlock());

    if (optionsContainer.childElementCount > 2) {
        document.getElementById("addOption").hidden = true;
    }
});

// Prevent submitting on Enter click
document.getElementById("productCreateModalForm").addEventListener("keypress", (e) => {
    if (e.code === "Enter") {
        e.preventDefault();
    }
});

// Checks if the input is unique.
function isInputUnique(inputs, target) {
    // Another variant is to find previous siblings and count them to find the index.
    let myArray = Array.from(inputs);
    myArray.splice(myArray.indexOf(target), 1);
    for (let i = 0; i < myArray.length; i++) {
        if (myArray[i].value.trim() === target.value.trim() && myArray[i].value.trim().length !== 0) {
            return false;
        }
    }
    return true;
}

// Add a duplication error message
function renderDuplicationErrorMessage(block, target) {
    const uniqueInputContainer = document.createElement("div");
    uniqueInputContainer.className = "duplication-error-message";
    const uniqueInputText = document.createElement("p");
    uniqueInputText.innerText = "You've already used the option value \"" + target.value + "\".";

    uniqueInputContainer.innerHTML = `
            <div class="alert-circle">
                <span>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
                        <path d="M8 4a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5a.75.75 0 0 1 .75-.75"></path>
                        <path d="M9 11a1 1 0 1 1-2 0 1 1 0 0 1 2 0"></path>
                        <path fill-rule="evenodd" d="M15 8a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-1.5 0a5.5 5.5 0 1 1-11 0 5.5 5.5 0 1 1 11 0"></path>
                    </svg>
                </span>
            </div>
        `;
    uniqueInputContainer.appendChild(uniqueInputText);
    block.appendChild(uniqueInputContainer);
}

function renderVariants(i, combinedInputData, j) {
    const variant = document.createElement("div");
    variant.className = "variant";
    variant.innerHTML = `
            <input type="checkbox">
            <div class="Polaris-DropZone__Container">
                <span>
                    <button class="_UnstyledButton_1w5gg_4" aria-label="Select image for all 4 variants with f option" type="button" aria-describedby="image-not-applied-:r8p:" tabindex="-1" aria-haspopup="dialog">
                        <div class="_Icon_10pr1_1 _mediumIcon_10pr1_24">
                            <span class="Polaris-Text--root Polaris-Text--visuallyHidden" id="image-not-applied-:r8p:">
                                Image is not applied
                            </span>
                            <span class="Polaris-Icon">
                                <s-internal-icon tone="highlight" type="image-add">
                                    <span aria-hidden="true" class="icon color-base tone-highlight size-base">
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
                                            <path d="M7.018 1.5h1.964c.813 0 1.469 0 2 .043.546.045 1.026.14 1.47.366.706.36 1.28.933 1.64 1.639.226.444.32.924.365 1.47.043.531.043 1.187.043 2v.982a.75.75 0 0 1-1.5 0v-.95c0-.852 0-1.447-.038-1.91-.037-.453-.107-.714-.207-.911a2.25 2.25 0 0 0-.984-.984c-.197-.1-.458-.17-.912-.207-.462-.037-1.057-.038-1.909-.038h-1.9c-.852 0-1.447 0-1.91.038-.453.037-.714.107-.911.207a2.25 2.25 0 0 0-.984.984c-.1.197-.17.458-.207.912-.037.462-.038 1.057-.038 1.909v1.39l1.013-1.013a1.75 1.75 0 0 1 2.474 0l2.543 2.543a.749.749 0 1 1-1.06 1.06l-2.543-2.543a.25.25 0 0 0-.354 0l-2.054 2.055q.007.169.02.317c.036.454.106.715.206.912.216.424.56.768.984.984.197.1.458.17.912.207.462.037 1.057.038 1.909.038h.95a.75.75 0 0 1 0 1.5h-.982c-.813 0-1.469 0-2-.043-.546-.045-1.026-.14-1.47-.366a3.76 3.76 0 0 1-1.64-1.638c-.226-.445-.32-.925-.365-1.471a11 11 0 0 1-.03-.597.7.7 0 0 1-.006-.234q-.009-.52-.007-1.169v-1.964c0-.813 0-1.469.043-2 .045-.546.14-1.026.366-1.47.36-.706.933-1.28 1.639-1.64.444-.226.924-.32 1.47-.365.531-.043 1.187-.043 2-.043"></path>
                                            <path d="M10.5 7a1.5 1.5 0 1 0-.001-3.001 1.5 1.5 0 0 0 .001 3.001"></path>
                                            <path d="M12.5 9.25a.75.75 0 0 1 .75.75v1.75h1.75a.75.75 0 0 1 0 1.5h-1.75v1.75a.75.75 0 0 1-1.5 0v-1.75h-1.75a.75.75 0 0 1 0-1.5h1.75v-1.75a.75.75 0 0 1 .75-.75"></path>
                                        </svg>
                                    </span>
                                </s-internal-icon>
                            </span>
                        </div>
                    </button>
                </span>
                <div>
                    <div class="variant-text">
                        <span class="variant-text-title"></span>
                    </div>
                </div>
            </div>
            <input type="number" class="variant-price"></input>
            <input type="number" class="variant-quantity"></input>
        `;

    if (inputData.length < 2) {
        const variantTextGroup = document.createElement("span");
        variantTextGroup.className = "variant-text-group";
        variant.querySelector(".variant-text").appendChild(variantTextGroup);
        variant.querySelector(".variant-text-title").innerHTML = combinedInputData[i][0].split(" / ")[0];
    } else {
        variant.querySelector(".variant-text-title").innerHTML = combinedInputData[i][j];
    }

    return variant;
}

