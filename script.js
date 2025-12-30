// Format currency value for display
function formatCurrency(value) {
    return new Intl.NumberFormat('de-DE', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

// Format number for display
function formatNumber(value) {
    return new Intl.NumberFormat('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

// Tab switching for gain method
function setupGainTabSwitching() {
    const tabBtns = document.querySelectorAll('.gain-tab-btn');
    const methods = document.querySelectorAll('.gain-method');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const targetTab = this.dataset.gainTab;
            
            // Remove active class from all tabs and methods
            tabBtns.forEach(b => b.classList.remove('active'));
            methods.forEach(m => m.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding method
            this.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// Calculate fees with min/max constraints
function calculateFees(amount, fixedFee, percentFee, minFee, maxFee) {
    const percentageFeeAmount = amount * (percentFee / 100);
    let totalFee = fixedFee + percentageFeeAmount;
    
    // Apply minimum fee if set and not zero
    if (minFee > 0 && totalFee < minFee) {
        totalFee = minFee;
    }
    
    // Apply maximum fee if set and not zero
    if (maxFee > 0 && totalFee > maxFee) {
        totalFee = maxFee;
    }
    
    return totalFee;
}

// Perform the main calculation
function calculate() {
    // Get form values
    const shares = parseFloat(document.getElementById('shares').value);
    const purchasePrice = parseFloat(document.getElementById('purchasePrice').value);
    const salePriceInput = parseFloat(document.getElementById('salePriceInput').value);
    const fixedFee = parseFloat(document.getElementById('fixedFee').value);
    const percentFee = parseFloat(document.getElementById('percentFee').value);
    const minFee = parseFloat(document.getElementById('minFee').value) || 0;
    const maxFee = parseFloat(document.getElementById('maxFee').value) || 0;
    const taxAllowance = parseFloat(document.getElementById('taxAllowance').value);
    const usedAllowance = parseFloat(document.getElementById('usedAllowance').value);
    const taxRate = parseFloat(document.getElementById('taxRate').value);

    // Validate basic inputs
    if (isNaN(shares) || isNaN(purchasePrice) || isNaN(salePriceInput) ||
        isNaN(taxAllowance) || isNaN(usedAllowance) || isNaN(taxRate)) {
        alert('Bitte füllen Sie alle erforderlichen Felder aus');
        return;
    }

    // Get gain based on selected method
    let capitalGain;
    const activeGainMethod = document.querySelector('.gain-method.active');
    const gainMethodId = activeGainMethod.id;

    if (gainMethodId === 'gain-absolute') {
        capitalGain = parseFloat(document.getElementById('gainAbsolute').value);
        if (isNaN(capitalGain)) {
            alert('Bitte geben Sie den Gewinn ein');
            return;
        }
    } else if (gainMethodId === 'gain-percent') {
        const gainPercent = parseFloat(document.getElementById('gainPercent').value);
        if (isNaN(gainPercent)) {
            alert('Bitte geben Sie den Gewinn in Prozent ein');
            return;
        }
        const costBasis = purchasePrice * shares;
        capitalGain = costBasis * (gainPercent / 100);
    }

    // Calculate basic values
    const costBasis = purchasePrice * shares;
    const saleValue = salePriceInput * shares;

    // Calculate fees with min/max constraints
    const saleFees = calculateFees(saleValue, fixedFee, percentFee, minFee, maxFee);
    const repurchaseFees = calculateFees(saleValue, fixedFee, percentFee, minFee, maxFee);
    const totalFees = saleFees + repurchaseFees;

    // Calculate net proceeds after all fees
    const netProceeds = saleValue - saleFees;

    // Calculate taxable gains
    const remainingAllowance = Math.max(0, taxAllowance - usedAllowance);
    const taxableCapitalGain = Math.max(0, capitalGain - remainingAllowance);

    // Calculate tax savings by using the allowance
    const taxSavings = Math.min(capitalGain, remainingAllowance) * (taxRate / 100);

    // Calculate net benefit (tax savings minus fees)
    const netBenefit = taxSavings - totalFees;

    // Display results
    displayResults(
        saleValue,
        costBasis,
        capitalGain,
        remainingAllowance,
        taxableCapitalGain,
        totalFees,
        taxSavings,
        netBenefit,
        salePriceInput,
        shares,
        purchasePrice,
        saleFees,
        repurchaseFees
    );
}

// Display results on page
function displayResults(
    saleValue,
    costBasis,
    capitalGain,
    remainingAllowance,
    taxableCapitalGain,
    totalFees,
    taxSavings,
    netBenefit,
    salePriceInput,
    shares,
    purchasePrice,
    saleFees,
    repurchaseFees
) {
    // Update result cards
    document.getElementById('resultCurrentValue').textContent = formatCurrency(saleValue);
    document.getElementById('resultCostBasis').textContent = formatCurrency(costBasis);
    document.getElementById('resultCapitalGain').textContent = formatCurrency(capitalGain);
    document.getElementById('resultRemainingAllowance').textContent = formatCurrency(remainingAllowance);
    document.getElementById('resultTaxableGains').textContent = formatCurrency(taxableCapitalGain);
    document.getElementById('resultTotalFees').textContent = formatCurrency(totalFees);
    document.getElementById('resultTaxSavings').textContent = formatCurrency(taxSavings);
    
    // Format net benefit with color
    const netBenefitElement = document.getElementById('resultNetBenefit');
    netBenefitElement.textContent = formatCurrency(netBenefit);
    netBenefitElement.classList.toggle('negative', netBenefit < 0);

    // Create summary text
    const summaryText = createSummaryText(
        salePriceInput,
        shares,
        purchasePrice,
        saleValue,
        capitalGain,
        remainingAllowance,
        totalFees,
        taxSavings,
        netBenefit,
        saleFees,
        repurchaseFees
    );
    document.getElementById('summaryText').innerHTML = summaryText;

    // Show results section
    document.getElementById('results').style.display = 'block';
    
    // Scroll to results
    document.getElementById('results').scrollIntoView({ behavior: 'smooth' });
}

// Create human-readable summary
function createSummaryText(
    salePriceInput,
    shares,
    purchasePrice,
    saleValue,
    capitalGain,
    remainingAllowance,
    totalFees,
    taxSavings,
    netBenefit,
    saleFees,
    repurchaseFees
) {
    let html = '<p>';
    
    const costBasis = purchasePrice * shares;
    const gainPercent = (capitalGain / costBasis * 100).toFixed(2);
    
    html += `Sie halten <strong>${formatNumber(shares)} Anteile</strong> mit Kaufkurs <strong>${formatCurrency(purchasePrice)}</strong> `;
    html += `(Gesamtkaufwert: <strong>${formatCurrency(costBasis)}</strong>). `;
    html += `Bei Verkaufskurs <strong>${formatCurrency(salePriceInput)}</strong> ergibt sich ein Gewinn von `;
    html += `<strong>${formatCurrency(capitalGain)}</strong> (<strong>${gainPercent}%</strong>).`;
    html += '</p>';

    // Fee breakdown
    html += '<p>';
    html += `<strong>Gebührenaufschlüsselung:</strong><br>`;
    html += `→ Verkaufsgebühren: ${formatCurrency(saleFees)}<br>`;
    html += `→ Neukaufgebühren: ${formatCurrency(repurchaseFees)}<br>`;
    html += `→ Gesamtgebühren: <strong>${formatCurrency(totalFees)}</strong>`;
    html += '</p>';

    // Tax benefit
    if (remainingAllowance > 0 && capitalGain > 0) {
        const usableAllowance = Math.min(capitalGain, remainingAllowance);
        html += '<p>';
        html += `<strong>Steuervorteil durch Freibetrag:</strong><br>`;
        html += `Sie können bis zu <strong>${formatCurrency(usableAllowance)}</strong> `;
        html += `der Gewinne durch Ihren Freibetrag abdecken. `;
        html += `Dies spart Ihnen <strong>${formatCurrency(taxSavings)}</strong> an Steuern.`;
        html += '</p>';
    } else {
        html += '<p>';
        html += `<strong>Freibetrag bereits ausgeschöpft oder kein Gewinn.</strong> `;
        html += `Es gibt keinen zusätzlichen Steuervorteil durch einen Freibetrag.`;
        html += '</p>';
    }

    // Final recommendation
    html += '<p>';
    if (netBenefit > 0) {
        html += `<strong style="color: var(--success-color);">✓ Empfehlung: DURCHFÜHREN</strong><br>`;
        html += `Der Netto-Vorteil nach Gebühren beträgt <strong>${formatCurrency(netBenefit)}</strong>. `;
        html += `Der Steuervorteil übersteigt die Gebühren.`;
    } else if (netBenefit > -10) {
        html += `<strong style="color: var(--warning-color);">⚠ Marginal</strong><br>`;
        html += `Der Netto-Vorteil beträgt <strong>${formatCurrency(netBenefit)}</strong>. `;
        html += `Die Kosten liegen sehr nahe am Steuervorteil.`;
    } else {
        html += `<strong style="color: var(--danger-color);">✗ Nicht empfohlen</strong><br>`;
        html += `Der Netto-Nachteil beträgt <strong>${formatCurrency(Math.abs(netBenefit))}</strong>. `;
        html += `Die Gebühren übersteigen den Steuervorteil.`;
    }
    html += '</p>';

    return html;
}

// Event listener for form submission
document.getElementById('calculatorForm').addEventListener('submit', function(event) {
    event.preventDefault();
    calculate();
});

// Allow Enter key to trigger calculation in input fields
document.getElementById('calculatorForm').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        calculate();
    }
});

// Initialize tab switching immediately
setupGainTabSwitching();
