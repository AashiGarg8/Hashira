const fs = require('fs');

function parseBigInt(valueStr, base) {
    const bigBase = BigInt(base);
    let result = 0n;
    const digits = "0123456789abcdefghijklmnopqrstuvwxyz";

    for (const char of valueStr.toLowerCase()) {
        const digitValue = digits.indexOf(char);
        if (digitValue === -1 || digitValue >= base) {
            throw new Error(`Invalid digit '${char}' for base ${base}`);
        }
        result = result * bigBase + BigInt(digitValue);
    }
    return result;
}

function findSecret(filePath) {
    try {
        const jsonContent = fs.readFileSync(filePath, 'utf8');
        const testCase = JSON.parse(jsonContent);

        const k = testCase.keys.k;
        const xCoords = [];
        const yCoords = [];

        for (let i = 0; i < k; i++) {
            const key = String(i + 1);
            xCoords.push(BigInt(key));

            const pointData = testCase[key];
            const base = parseInt(pointData.base, 10);
            const valueStr = pointData.value;
            yCoords.push(parseBigInt(valueStr, base));
        }

        let secret = 0n;
        for (let j = 0; j < k; j++) {
            let numerator = 1n;
            let denominator = 1n;

            for (let i = 0; i < k; i++) {
                if (i === j) continue;
                numerator *= xCoords[i];
                denominator *= (xCoords[i] - xCoords[j]);
            }
            const term = yCoords[j] * numerator / denominator;
            secret += term;
        }

        console.log(`The calculated secret (C) is: ${secret}`);

    } catch (error) {
        console.error("An error occurred:", error.message);
    }
}

const filePath = process.argv[2];
if (!filePath) {
    console.log("Error: Please provide the path to the JSON test case file.");
    console.log("Usage: node solve.js <path_to_file.json>");
} else {
    findSecret(filePath);
}