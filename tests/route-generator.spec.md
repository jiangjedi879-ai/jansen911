# Route Generator Checks

## buildInitialRoute

Input spots:

- Tiananmen: morning, 39.9087, 116.3975
- Jingshan Park: afternoon, 39.925, 116.397
- Sanlitun: evening, 39.936, 116.455

Expected:

- groupedRoute.morning length is 1
- groupedRoute.afternoon length is 1
- groupedRoute.evening length is 1
- orderedSpots length is 3

## recalculateSegments

Input ordered spots:

- A: 39.9087, 116.3975
- B: 39.9163, 116.3972

Expected:

- returns one segment
- segment distanceKm is greater than 0
- segment driveMinutes is greater than 0
