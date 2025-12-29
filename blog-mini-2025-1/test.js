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
        const filePath = 'file://' + path.resolve('/workspace/index.html');
        console.log('Loading page:', filePath);
        
        await page.goto(filePath, { waitUntil: 'networkidle' });
        
        // Wait for animations to complete
        await page.waitForTimeout(2000);
        
        // Check if key elements are present
        const heroTitle = await page.$('h1');
        const navBar = await page.$('.navbar');
        const services = await page.$('.services');
        const portfolio = await page.$('.portfolio');
        const contactForm = await page.$('#contactForm');
        
        console.log('Page loaded successfully!');
        console.log('Hero title present:', !!heroTitle);
        console.log('Navigation bar present:', !!navBar);
        console.log('Services section present:', !!services);
        console.log('Portfolio section present:', !!portfolio);
        console.log('Contact form present:', !!contactForm);
        
        // Check page title
        const title = await page.title();
        console.log('Page title:', title);
        
        // Report errors
        if (errors.length > 0) {
            console.log('\nErrors found:');
            errors.forEach(err => console.log('  -', err));
        } else {
            console.log('\nNo console errors detected!');
        }
        
    } catch (err) {
        console.error('Test failed:', err.message);
    } finally {
        await browser.close();
    }
    
    return errors.length === 0;
}

testPage().then(success => {
    process.exit(success ? 0 : 1);
});
