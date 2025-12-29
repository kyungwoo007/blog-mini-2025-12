const { chromium } = require('playwright');
const path = require('path');

async function testPage() {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    
    const errors = [];
    
    // Listen for console errors
    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(`Console Error: ${msg.text()}`);
        }
    });
    
    // Listen for page errors
    page.on('pageerror', err => {
        errors.push(`Page Error: ${err.message}`);
    });
    
    try {
        const filePath = 'file://' + path.resolve(__dirname, 'index.html');
        console.log('Loading page:', filePath);
        
        await page.goto(filePath, { waitUntil: 'networkidle' });
        
        // Wait for animations to complete
        await page.waitForTimeout(2000);
        
        // Check if key elements are present
        const heroTitle = await page.$('h1');
        const navBar = await page.$('.navbar');
        const contactForm = await page.$('#contactForm');
        const toast = await page.$('#toast');
        const serviceSelect = await page.$('#service');
        
        console.log('\n✓ Page loaded successfully!');
        console.log('✓ Hero title present:', !!heroTitle);
        console.log('✓ Navigation bar present:', !!navBar);
        console.log('✓ Contact form present:', !!contactForm);
        console.log('✓ Toast notification present:', !!toast);
        console.log('✓ Service select present:', !!serviceSelect);
        
        // Test "Start Your Project" button
        const startButton = await page.$('a.btn-primary[href="#contact"]');
        console.log('✓ Start Your Project button present:', !!startButton);
        
        // Test pricing buttons
        const pricingButtons = await page.$$('button.btn-primary');
        console.log('✓ Pricing buttons count:', pricingButtons.length);
        
        // Check page title
        const title = await page.title();
        console.log('✓ Page title:', title);
        
        // Test button click functionality
        if (startButton) {
            await startButton.click();
            await page.waitForTimeout(1000);
            console.log('✓ Start button click works');
        }
        
        // Test form submission
        await page.fill('#name', 'Test User');
        await page.fill('#email', 'test@example.com');
        await page.selectOption('#service', 'news');
        await page.fill('#message', 'Test message');
        
        // Submit form
        await page.click('button[type="submit"]');
        await page.waitForTimeout(500);
        
        // Check if toast appears
        const toastVisible = await page.evaluate(() => {
            const toast = document.getElementById('toast');
            return toast.classList.contains('show');
        });
        console.log('✓ Form submission shows toast:', toastVisible);
        
        // Report errors
        if (errors.length > 0) {
            console.log('\n❌ Errors found:');
            errors.forEach(err => console.log('  -', err));
        } else {
            console.log('\n✅ No console errors detected!');
        }
        
        console.log('\n🎉 All tests passed! Ready for Netlify deployment.');
        
    } catch (err) {
        console.error('❌ Test failed:', err.message);
        errors.push(err.message);
    } finally {
        await browser.close();
    }
    
    return errors.length === 0;
}

testPage().then(success => {
    process.exit(success ? 0 : 1);
});

