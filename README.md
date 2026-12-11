# Pocket Ledger

A small web app I use to keep track of my monthly spending and my motorbike's fuel and service costs. I wanted something quick to use on my phone, without ads or a subscription, that keeps all the data in my own Google Sheet.

It runs in the browser and can be added to the phone's home screen, so it opens like a normal app.

<table>
  <tr>
    <th>Monthly overview</th>
    <th>Bike</th>
    <th>Bike charts and reminders</th>
  </tr>
  <tr>
    <td valign="top"><img src="screenshots/home.png" width="260" alt="Home screen with the month's total, budget, category breakdown and recent entries"></td>
    <td valign="top"><img src="screenshots/bike.png" width="260" alt="Bike screen with mileage, fuel and service totals and the fuel and service log"></td>
    <td valign="top"><img src="screenshots/bike-charts.png" width="260" alt="Distance forecast, mileage per top-up, monthly bike cost and service reminders"></td>
  </tr>
</table>

<sub>Screenshots use sample data.</sub>

## What it does

### Daily spending
- Add a cost in a few taps: amount, category, an optional note, and the date (today by default, easy to change).
- **Save & add another** for entering several costs at once, like after a shopping trip.
- Edit or delete any entry by tapping it.
- Home screen shows the month at a glance: total spent, today's spending, daily average, a category breakdown and a day-by-day chart.
- Optional monthly budget with a progress bar and how much is left.

### Reports
- Monthly, 6-month and yearly views.
- Monthly totals as a bar chart.
- Category-wise totals, compared with the previous period (what went up, what went down).
- Search all entries by note, category or amount.
- Export everything to CSV.

### Bike (or car)
- **Fuel log:** odometer, litres and amount for every fill-up.
- **Mileage for each fill-up** (km/L), worked out with the full-tank method, so a partial fill doesn't spoil the number.
- **Service log:** oil changes, chain, tyres, brakes and so on, with cost and notes. Fuel and service are shown together in one list.
- Average mileage, fuel cost this month and overall, service total and cost per km.
- **Distance:** how many km I usually ride in a month, how far I've gone this month, and a forecast for the month end with the fuel it will need.
- Charts for mileage over time and monthly fuel and service cost.
- **Reminders:** engine oil change by km, and the next service by a target date.
- More than one vehicle is supported. A bike and a car each get their own log.

### Settings
- Light, dark or automatic theme, and a choice of accent colour.
- Currency in Taka (৳) or US Dollar ($).
- Add, rename, recolour or hide categories.
- Choose whether bike costs count toward monthly spending.

## Use case

I wanted to know where my money actually goes each month, and how much the bike really costs me to run. On my phone I add a cost right after paying. At the petrol pump I log the fill-up, and the app tells me the mileage straight away. At the end of the month the reports show which categories grew, and the Bike tab shows fuel cost, km ridden and when the next service is due.

All the data sits in a Google Sheet with one tab each for expenses, fuel, service, vehicles and categories. I can open it any time and even type entries straight into it, and the app picks them up.

## How it's built

- **Front end:** plain HTML, CSS and JavaScript with no frameworks. Hosted on GitHub Pages and installable as a home-screen app.
- **Back end:** Google Apps Script attached to a Google Sheet.
- **Storage:** the Google Sheet itself.
- Works offline: entries made without internet are saved on the phone and sent once it's back online.

Made for personal use, mainly on an Android phone, but it works on a desktop browser too.
