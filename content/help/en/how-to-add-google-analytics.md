---
title: How to add Google Analytics
---

Google Analytics tells you how many people visit your website and what they do there. This guide explains what it is, what your site needs before we add it, and what you set up yourself.

## What Google Analytics does and why use it

[Google Analytics](https://marketingplatform.google.com/about/analytics/) is a Google tool that measures how people use your website. It shows you things like:

- How many people visit, and when
- Which pages they look at
- How they found you (a Google search, social media, another website)
- Which devices they use and roughly where they are

With this, you can see what works on your site and what doesn't, and make decisions based on real numbers instead of guesses.

Important to note:

- It's free. Google offers it "free of charge".
- It only counts visitors who accept cookies (see the next section).

## Before you start: cookie consent is required (GDPR)

Adding Google Analytics means we must also add a cookie banner to your site.

**Why:** Google Analytics saves a small file called a cookie in each visitor's browser, so it can tell visitors apart. It also collects details like their device and approximate location. Under the GDPR (EU) and the UK GDPR and PECR (UK), you need your visitors' permission before you do this. Google's own rules also require it for visitors from the EU and the UK.

**What this means for your site:**

- **A cookie banner.** It asks visitors whether they accept analytics cookies. Accepting and rejecting must be equally easy, and Google Analytics doesn't load until the visitor accepts.
- **A preferences option.** A small button that stays on the page, so visitors can change their mind at any time.
- **A privacy policy update.** Your privacy policy has to say that you use Google Analytics, what it collects and why.

## Creating your Google Analytics account and property

You need a Google account (a Gmail address works). In Google Analytics, the **account** is your business and the **property** is your website.

1. Go to [analytics.google.com](https://analytics.google.com) and sign in with your Google account.
2. Click **Start measuring**.
3. Type an account name, like your business name. Choose which data you want to share with Google, then click **Next**.
4. Type a property name, like "My Business website". Choose your time zone and currency, then click **Next**.
5. Choose your industry and the size of your business, then click **Next**.
6. Choose what you want to use Google Analytics for, then click **Create**.
7. Accept the Google Analytics Terms of Service and the Data Processing Amendment.

Your property is ready, but it isn't connected to your website yet. That's the next section.

## Setting up a data stream and getting your Measurement ID

A **data stream** is the connection between your website and your property. You create it, send us its Measurement ID, and we do the rest.

1. In Google Analytics, open **Admin**.
2. Under **Data collection and modification**, click **Data streams**.
3. Click **Add stream**, then choose **Web**.
4. Type your website's address (for example, `yourwebsite.com`) and a name for the stream, like "My Business website". Leave **enhanced measurement** turned on: Google recommends it.
5. Click **Create stream**.
6. Open the stream (click its name in the list if it isn't open already). Under **Stream details**, copy the **Measurement ID**, a code that starts with "G-".
7. Email it to us at [n2shader@gmail.com](mailto:n2shader@gmail.com).

Once it's live, you'll see visitors in the **Realtime** report within about 30 minutes. The rest of the reports can take 24 to 48 hours to show data the first time.
