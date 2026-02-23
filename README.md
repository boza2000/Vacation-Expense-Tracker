Project Brief: Family Vacation Expense Tracker
The objective was to develop a collaborative web application designed to help families track their total expenditures during the planning and execution phases of a vacation. The app provides a consolidated view of costs for every trip taken. It also uses API call to convert currency if needed.
App has Multi-User Access: A shared web interface accessible by multiple family members simultaneously. No authentication currently, since it will be accessed through VPN and will be hosted as docker container on a local small server.
App covers all phases of the trip:
1.	Trip Initialization: Users can create a new "Trip" profile by entering a Title, start and end date and Detailed Description
2.	Expense Logging: This module tracks individual purchases as they occur. Usually these include purchases prior to the departure – booking hotel, booking flights, Rental car, etc… 
3.	Currency conversion:  Application uses https://api.frankfurter.dev/v1/latest to convert the currency of the expense line. The conversion is done on the moment of expense submission.
4.	Balance Reconciliation: Since it is very demanding and tedious to track each individual receipt, the application proposes to note and enter the initial amount of money family takes with them at the start – as cash or as balance on their credit or debit cards/accounts. It basically includes the following:
   a.	Asset Name/Description: (e.g., "Father's Mastercard" or “Cash caried by Mom”).
   b.	Starting Balance: Amount in EUR at the beginning of the trip.
   c.	Ending Balance: Amount in EUR at the conclusion of the trip.
5.	Reporting: 
   a.	Total trip cost in Eur
   b.	Expenses by category, by trip, all trips, etc…
   c.	Breakdown of the money spent by credit card or cash

