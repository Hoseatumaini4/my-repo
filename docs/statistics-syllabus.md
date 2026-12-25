# Statistical Analysis Syllabus Explained with Examples

Each topic is followed by a plain explanation and an example in brackets. Most examples use broiler chicken farming, and the numbers in them are made up for illustration.

## Chapter 1: Foundations of Statistics

- **1.1 Meaning and importance of statistics** (collecting and analysing numbers to make decisions. Example: using records from 200 farms to learn what makes broiler farming profitable.)
- **1.2 Types of statistics** (the two main branches: describing data and drawing conclusions from it. Example: reporting average profit, then testing whether it differs between districts.)
- **1.3 Types of data** (numbers or categories. Example: feed cost is a number; breed is a category.)
- **1.4 Variables and measurement scales** (a variable is anything that differs between cases; the scale is nominal, ordinal, interval or ratio. Example: district is nominal, education level is ordinal, temperature in °C is interval, weight is ratio.)
- **1.5 Population and sample** (everyone of interest versus the part you study. Example: all broiler farmers in a county versus the 300 you interview.)
- **1.6 Parameters and statistics** (a parameter describes the population, a statistic describes the sample. Example: the unknown average profit of all farmers versus the average of your 300.)
- **1.7 Descriptive and inferential statistics** (summarising the sample versus generalising to the population. Example: “40% of sampled farmers are women” versus estimating that share for the whole county.)
- **1.8 Research questions and hypotheses** (what you want to know and the testable guess. Example: does training affect profit? Guess: trained farmers earn more.)

## Chapter 2: Research Design and Sampling

- **2.1 Quantitative research design** (a plan based on measured numbers. Example: recording each farm’s costs and sales.)
- **2.2 Cross-sectional research design** (data collected once, at one period. Example: surveying farmers in March only.)
- **2.3 Explanatory research design** (studies why things are related. Example: why some farms make more profit than others.)
- **2.4 Probability and non-probability sampling** (random selection with known chances, or selection without them. Example: drawing names by lottery versus interviewing whoever is at the market.)
- **2.5 Simple random sampling** (everyone has an equal chance. Example: picking 100 farmers at random from a list of 1,000.)
- **2.6 Stratified random sampling** (split into groups, then sample randomly in each. Example: sampling small, medium and large farms separately.)
- **2.7 Sample size determination** (deciding how many to study. Example: choosing enough farms to keep the error near 5%.)
- **2.8 Cochran’s sample size formula** (n₀ = Z²pq/e² for large populations. Example: with 95% confidence, p = 0.5 and error 0.05, n₀ is about 385.)
- **2.9 Finite population correction** (shrinks the sample when the population is small: n = n₀ / (1 + (n₀ − 1)/N). Example: with N = 1,000, 385 becomes about 278.)
- **2.10 Non-response adjustment** (adds extra people to cover refusals. Example: needing 278 and expecting 90% to respond, approach 278 / 0.9 ≈ 309.)

## Chapter 3: Data Management and Preparation

- **3.1 Data collection and coding** (gathering answers and giving them codes. Example: male = 0, female = 1.)
- **3.2 Data entry and validation** (typing data in with rules that block mistakes. Example: the form rejects an age of 250.)
- **3.3 Data cleaning** (fixing errors and duplicates. Example: removing a farm entered twice.)
- **3.4 Missing data analysis** (checking what is blank and why. Example: many large farms refused to state income.)
- **3.5 Outlier detection and treatment** (finding unusual values and checking them. Example: a feed price 100 times higher than others is probably a typing error.)
- **3.6 Data transformation** (changing the scale of a variable. Example: taking the log of farm size to reduce skew.)
- **3.7 Variable construction** (creating new variables from old ones. Example: profit = revenue − cost.)
- **3.8 Index construction** (combining several items into one score. Example: an institutional support score from credit, extension and cooperative membership.)
- **3.9 Data consistency checks** (making sure answers agree with each other. Example: birds sold cannot exceed birds bought.)
- **3.10 GPS and spatial data preparation** (cleaning location coordinates. Example: a farm that plots in the ocean has swapped latitude and longitude.)

## Chapter 4: Descriptive Statistics

- **4.1 Frequency distributions** (counts of each value. Example: 60 small, 30 medium, 10 large farms.)
- **4.2 Percentages and proportions** (parts of the whole. Example: 60 of 100 farms is 60%, or 0.60.)
- **4.3 Mean, median and mode** (average, middle value, most common value. Example: for profits 2, 3, 3, 4, 18: mean 6, median 3, mode 3.)
- **4.4 Variance and standard deviation** (how spread out values are. Example: mean weight 2 kg with SD 0.1 is far more uniform than SD 0.5.)
- **4.5 Minimum and maximum** (smallest and largest. Example: flocks range from 50 to 5,000 birds.)
- **4.6 Quartiles and percentiles** (cut points in ordered data. Example: the 75th percentile of profit is the level 75% of farms fall below.)
- **4.7 Cross-tabulations** (a table of two categories together. Example: training (yes/no) by profit (profit/loss).)
- **4.8 Tables and graphical presentation** (showing data visually. Example: a bar chart of average profit per district.)
- **4.9 Distribution analysis** (looking at the shape of data. Example: most farms earn little and a few earn much, so it is right-skewed.)

## Chapter 5: Probability and Statistical Distributions

- **5.1 Basic probability** (the chance of an event, from 0 to 1. Example: 5 of 100 birds die, so the chance is 0.05.)
- **5.2 Conditional probability** (chance of one thing given another. Example: chance of profit given the farmer had training.)
- **5.3 Probability distributions** (all possible values and their chances. Example: the chances of 0, 1, 2 or more deaths in a pen.)
- **5.4 Normal distribution** (the symmetric bell curve. Example: broiler weights clustering around 2 kg.)
- **5.5 Binomial distribution** (number of successes in a fixed number of yes/no trials. Example: how many of 20 birds survive.)
- **5.6 Poisson distribution** (counts of events in a period. Example: disease outbreaks per farm per year.)
- **5.7 Sampling distributions** (how a statistic varies across many samples. Example: average profit from many different samples of 100 farms.)
- **5.8 Central Limit Theorem** (averages of large samples are roughly normal, even if the data are skewed. Example: skewed profits, but their sample means form a bell shape.)
- **5.9 Standard errors** (how precise an estimate is: SD/√n. Example: SD 100 and n = 100 gives 10.)
- **5.10 Confidence intervals** (a likely range for the true value. Example: mean profit 500, 95% interval 480 to 520.)

## Chapter 6: Statistical Inference and Hypothesis Testing

- **6.1 Null and alternative hypotheses** (“no effect” versus “there is an effect”. Example: training does not change profit, versus it does.)
- **6.2 Significance levels** (the false-alarm risk you accept, often 0.05. Example: a 5% risk of claiming an effect that is not real.)
- **6.3 P-values** (how surprising your data would be if there were no effect. Example: p = 0.01 is strong evidence against “no effect”.)
- **6.4 Type I and Type II errors** (false alarm and missed effect. Example: saying a useless feed works; or saying a good feed does not.)
- **6.5 Statistical power** (chance of detecting a real effect. Example: 80% power means an 8 in 10 chance of finding it.)
- **6.6 One-tailed and two-tailed tests** (testing one direction or both. Example: “feed A is better” versus “feed A is different”.)
- **6.7 Confidence intervals** (the range also tests the hypothesis. Example: a profit gap of 10 to 90 excludes 0, so it is significant.)
- **6.8 Statistical versus practical significance** (real is not always important. Example: a 2-shilling gain may be significant but too small to matter.)

## Chapter 7: Parametric Statistical Tests

These tests assume roughly normal data or fairly large samples.

- **7.1 One-sample t-test** (compares one average with a fixed value. Example: is mean weight different from 2 kg?)
- **7.2 Independent-samples t-test** (compares two separate groups. Example: profit of cooperative members versus non-members.)
- **7.3 Paired-samples t-test** (compares the same units twice. Example: each farm’s profit before and after training.)
- **7.4 Welch’s t-test** (two groups with unequal spread. Example: large farms vary far more than small ones.)
- **7.5 One-way ANOVA** (compares three or more group averages by one factor. Example: profit across three districts.)
- **7.6 Two-way ANOVA** (two factors and their interaction. Example: effect of breed and feed type on weight.)
- **7.7 F-test** (compares variances, or tests several effects at once. Example: is weight more variable under feed A than feed B?)
- **7.8 Post-hoc tests** (find which groups differ after ANOVA. Example: Tukey shows district C differs from A and B.)

## Chapter 8: Non-Parametric Statistical Tests

These tests do not require normal data.

- **8.1 Mann–Whitney U test** (two separate groups, using ranks. Example: satisfaction ratings of members versus non-members.)
- **8.2 Wilcoxon signed-rank test** (paired data, using ranks. Example: ratings before and after training.)
- **8.3 Kruskal–Wallis test** (three or more separate groups. Example: skewed profits across three districts.)
- **8.4 Friedman test** (same units under three or more conditions. Example: the same farmers rank three feeds.)
- **8.5 Chi-square test** (are two categories related? Example: is training linked to vaccinating birds?)
- **8.6 Fisher’s exact test** (like chi-square, for small counts. Example: only 3 farmers in one cell of the table.)

## Chapter 9: Correlation and Association Analysis

- **9.1 Covariance** (whether two variables move together. Example: positive if farms using more feed also earn more.)
- **9.2 Pearson correlation** (strength of a straight-line relationship, −1 to +1. Example: feed eaten and weight, r = 0.85.)
- **9.3 Spearman rank correlation** (correlation of ranks, for ordered or curved but one-directional data. Example: education level and profit rank.)
- **9.4 Kendall’s tau** (another rank measure, good for small samples with ties. Example: agreement between two experts ranking 12 farms.)
- **9.5 Correlation significance testing** (is the correlation different from zero? Example: r = 0.30 with p < 0.05.)
- **9.6 Correlation matrices** (a table of all pairwise correlations. Example: feed, labour, flock size and profit together.)
- **9.7 Association between categorical variables** (strength of link between categories. Example: Cramér’s V for gender and type of market used.)

Correlation does not prove that one thing causes the other.

## Chapter 10: Simple and Multiple Linear Regression

- **10.1 Regression concepts** (predicting an outcome from other variables. Example: predicting profit from flock size.)
- **10.2 Simple linear regression** (one predictor. Example: profit explained by flock size.)
- **10.3 Multiple linear regression** (several predictors. Example: profit explained by flock size, feed price and training.)
- **10.4 Ordinary Least Squares (OLS)** (picks the line with the smallest sum of squared errors. Example: the best-fitting line through farm points.)
- **10.5 Regression equations** (the formula of the model. Example: profit = 100 + 5 × birds.)
- **10.6 Regression coefficients** (change in outcome per one unit of a predictor, others held fixed. Example: 5 means each extra bird adds 5 shillings.)
- **10.7 Intercept and error terms** (the starting value and the unexplained part. Example: predicted 600, actual 650, so the residual is 50.)
- **10.8 R-squared and adjusted R-squared** (share of variation explained; adjusted penalises extra variables. Example: R² = 0.60 means 60% explained.)
- **10.9 Individual coefficient significance tests** (t-test for each predictor. Example: is the effect of training different from zero?)
- **10.10 Joint significance F-tests** (tests several coefficients together. Example: do all institutional variables matter as a group?)
- **10.11 Categorical explanatory variables** (groups used as predictors. Example: district A, B or C.)
- **10.12 Dummy variables** (0/1 codes for categories. Example: member = 1, non-member = 0.)
- **10.13 Interaction terms** (one effect depends on another variable. Example: training helps more when farmers also have credit.)

## Chapter 11: Regression Assumptions and Diagnostic Tests

- **11.1 Linearity** (the relationship follows the modelled shape. Example: if profit rises then falls with flock size, add a squared term.)
- **11.2 Normality of residuals** (errors are roughly bell-shaped. Example: check with a Q-Q plot.)
- **11.3 Homoscedasticity** (errors have equal spread. Example: prediction errors are similar for small and large farms.)
- **11.4 Heteroskedasticity** (errors have unequal spread. Example: errors grow as farms get bigger.)
- **11.5 Multicollinearity** (predictors overlap strongly. Example: number of birds and total feed used move almost together.)
- **11.6 Independence of errors** (one error does not predict another. Example: neighbouring farms hit by the same disease break this.)
- **11.7 Variance Inflation Factor (VIF)** (measures multicollinearity. Example: VIF above 10 is a common warning sign.)
- **11.8 Breusch–Pagan test** (tests for heteroskedasticity. Example: p < 0.05 suggests unequal spread.)
- **11.9 Ramsey RESET test** (checks for a wrong functional form. Example: p < 0.05 suggests a missing squared or interaction term.)
- **11.10 Studentised residuals** (scaled errors that flag odd cases. Example: a farm beyond ±3 deserves checking.)
- **11.11 Cook’s distance** (how much one case changes the results. Example: one huge farm that alters the whole line.)
- **11.12 Robust standard errors** (standard errors that remain valid under unequal spread. Example: same coefficients, more honest p-values.)
- **11.13 Model specification and selection** (choosing variables and form. Example: comparing models with and without flock size squared.)

## Chapter 12: Profitability and Economic Analysis

- **12.1 Revenue calculation** (quantity × price. Example: 95 birds × 500 = 47,500.)
- **12.2 Variable and fixed costs** (costs that change with output and those that do not. Example: feed is variable; the poultry house is fixed.)
- **12.3 Total production costs** (variable plus fixed. Example: 30,000 + 5,000 = 35,000.)
- **12.4 Gross margin analysis** (revenue minus variable costs. Example: 47,500 − 30,000 = 17,500.)
- **12.5 Gross margin per unit** (margin per bird or per kg. Example: 17,500 / 95 ≈ 184 per bird sold.)
- **12.6 Profitability indicators** (measures of how well money is earned. Example: net profit 12,500 / total cost 35,000 ≈ 36% return.)
- **12.7 Feed conversion ratio** (feed eaten per kg of weight gained; lower is better. Example: 3.4 kg feed for 2 kg gain is 1.7.)
- **12.8 Mortality rate** (share of birds that die. Example: 5 of 100 is 5%.)
- **12.9 Cost and revenue analysis** (comparing money in and out. Example: finding that feed is the largest cost.)
- **12.10 Inverse Hyperbolic Sine (IHS) transformation** (a log-like scale that also handles zero and negative values. Example: transforming profit when some farms made losses.)

## Chapter 13: Spatial Statistics

- **13.1 Introduction to spatial statistics** (statistics that use location. Example: are profitable farms found near each other?)
- **13.2 Geographic coordinates** (latitude and longitude. Example: Nairobi is near −1.29, 36.82.)
- **13.3 Spatial data structures** (points, lines and areas. Example: farms, roads and county boundaries.)
- **13.4 Spatial proximity and distance** (how close things are. Example: kilometres from each farm to the market.)
- **13.5 Spatial weights matrices** (a table saying who counts as whose neighbour. Example: weight 1 for farms within 5 km, else 0.)
- **13.6 K-nearest-neighbour method** (each case gets its K closest neighbours. Example: the 5 nearest farms.)
- **13.7 Inverse-distance weighting** (closer neighbours count more. Example: a farm 1 km away weighs twice one 2 km away, using 1/distance.)
- **13.8 Row-standardisation** (each farm’s weights add to 1. Example: 4 equal neighbours get 0.25 each.)
- **13.9 Spatial autocorrelation** (nearby values are alike or unlike. Example: high-profit farms cluster together.)
- **13.10 Spatial heterogeneity** (relationships differ by place. Example: credit helps more in remote areas.)
- **13.11 Spatial dependence** (what happens in one place relates to nearby places. Example: farmers copying a successful neighbour.)

## Chapter 14: Spatial Statistical Tests

- **14.1 Global Moran’s I** (one number for clustering over the whole area. Example: a positive value means similar profits sit together.)
- **14.2 Significance testing of Moran’s I** (is the pattern more than chance? Example: shuffle farm locations 999 times and compare.)
- **14.3 Local Indicators of Spatial Association (LISA)** (measures of clustering for each location. Example: a map showing where clusters are.)
- **14.4 Local Moran’s I** (the most common LISA measure. Example: one farm and its neighbours all earn well.)
- **14.5 High-high and low-low clusters** (similar values together. Example: a pocket of profitable farms, or of struggling ones.)
- **14.6 High-low and low-high spatial outliers** (a case unlike its neighbours. Example: one rich farm among poor ones.)
- **14.7 Spatial autocorrelation of regression residuals** (do model errors still cluster? Example: if yes, something location-related is missing.)

## Chapter 15: Geographically Weighted Regression (GWR)

- **15.1 Introduction to GWR** (a separate local regression at each location. Example: how feed cost affects profit near each farm.)
- **15.2 Global regression versus local regression** (one effect for all, or one per place. Example: a single training effect versus a map of effects.)
- **15.3 Spatially varying coefficients** (effects that change across space. Example: distance to market matters more in the north.)
- **15.4 Local parameter estimation** (estimating each place using nearby data. Example: nearby farms get the most weight.)
- **15.5 Gaussian kernel weighting** (weights fall smoothly with distance. Example: a farm next door counts almost fully, a far one very little.)
- **15.6 Fixed and adaptive bandwidths** (same distance everywhere, or same number of neighbours. Example: 10 km versus the 30 nearest farms.)
- **15.7 Bandwidth selection** (choosing how local to be. Example: too small is noisy, too large hides local differences.)
- **15.8 Cross-validation** (predict each farm without using it and pick the best setting. Example: the bandwidth with the lowest prediction error.)
- **15.9 Local multicollinearity** (predictors overlap in some places only. Example: in one village all members also have credit.)
- **15.10 GWR model interpretation** (reading coefficient maps. Example: darker areas show a stronger feed-cost effect.)
- **15.11 Corrected Akaike Information Criterion (AICc)** (balances fit and complexity; lower is better. Example: GWR 410 beats OLS 450.)
- **15.12 Prediction error comparison** (which model predicts better. Example: comparing RMSE of OLS and GWR.)
- **15.13 Monte Carlo test of spatial variability** (checks by reshuffling whether differences across space are real. Example: the credit effect truly varies.)
- **15.14 GWR residual diagnostics** (checking the remaining errors. Example: Moran’s I on residuals should be near zero.)

## Chapter 16: Stochastic Frontier Analysis (SFA)

- **16.1 Introduction to production economics** (how inputs become outputs. Example: feed, chicks and labour become meat.)
- **16.2 Production functions** (an equation linking inputs to the most output possible. Example: kg of meat from kg of feed.)
- **16.3 Production possibility frontiers** (the limit of what resources can produce. Example: a shed used for more broilers leaves less room for layers.)
- **16.4 Technical efficiency** (getting the most output from given inputs. Example: a farm producing 180 kg where 200 kg is possible is 90% efficient.)
- **16.5 Allocative efficiency** (using the cheapest input mix given prices. Example: choosing a cheaper feed mix that gives the same growth.)
- **16.6 Economic efficiency** (technical × allocative. Example: 0.90 × 0.80 = 0.72.)
- **16.7 Stochastic Frontier Analysis** (estimates the best-practice frontier while allowing for luck. Example: separating poor management from a heatwave.)
- **16.8 Cobb–Douglas production function** (a simple log-linear form with fixed elasticities. Example: ln output = a + b ln feed + c ln labour.)
- **16.9 Translog production function** (a flexible form with squares and interactions. Example: feed’s effect depends on the amount of labour.)
- **16.10 Stochastic error components** (the error has two parts, v − u. Example: v is chance, u is inefficiency.)
- **16.11 Random noise and inefficiency** (luck versus shortfall. Example: a power cut is noise; poor feeding routines are inefficiency.)
- **16.12 Half-normal distribution** (assumes inefficiency is positive and mostly small. Example: most farms are near the frontier.)
- **16.13 Truncated-normal distribution** (positive inefficiency whose typical value need not be zero. Example: most farms are moderately inefficient.)
- **16.14 Inefficiency-effects model** (explains inefficiency while estimating the frontier. Example: training reduces inefficiency.)
- **16.15 Technical efficiency scores** (a 0 to 1 score per farm. Example: 0.75 means 75% of possible output.)
- **16.16 Maximum Likelihood Estimation** (picks the values that make the observed data most probable. Example: software searches for the best frontier coefficients.)

## Chapter 17: Stochastic Frontier Model Tests

- **17.1 Generalised likelihood-ratio test** (compares a simpler and a fuller model: LR = −2 × (simple − full log-likelihood). Example: −120 and −110 give 20.)
- **17.2 Test of no technical inefficiency** (tests whether inefficiency exists, using mixed chi-square critical values. Example: rejecting means SFA is justified over OLS.)
- **17.3 Gamma parameter interpretation** (share of error variance linked to inefficiency. Example: γ = 0.85 means inefficiency dominates, noise is small.)
- **17.4 Cobb–Douglas versus Translog model test** (are the extra terms needed? Example: a significant LR test favours Translog.)
- **17.5 Production input elasticity** (percent output change from a 1% input change. Example: 0.6 for feed means 10% more feed gives about 6% more meat.)
- **17.6 Inefficiency determinants** (factors raising or lowering inefficiency. Example: a negative coefficient on extension visits means less inefficiency.)
- **17.7 Technical efficiency ranking** (ordering farms by score. Example: identifying the top 10% to learn from.)
- **17.8 Bootstrap estimation** (re-sampling your data many times. Example: re-estimating the model on 1,000 resamples.)
- **17.9 Bootstrap standard errors** (uncertainty measured from those repeats. Example: the spread of 1,000 feed coefficients.)
- **17.10 Two-stage estimation considerations** (scoring efficiency first and regressing it later can bias results. Example: prefer the one-step model in 16.14.)

## Chapter 18: Moderation and Interaction Analysis

- **18.1 Introduction to moderation** (a third variable changes the strength of an effect. Example: the flock size effect depends on credit access.)
- **18.2 Moderating and mediating variables** (a moderator changes an effect; a mediator carries it. Example: credit moderates; training improves feeding (mediator), which raises profit.)
- **18.3 Moderated multiple regression** (regression with a product term. Example: profit = flock + credit + flock × credit.)
- **18.4 Interaction effects** (the combined effect differs from the sum. Example: training plus credit gives more than each added separately.)
- **18.5 Continuous-by-binary interactions** (a number times a yes/no. Example: flock size × cooperative membership.)
- **18.6 Continuous-by-continuous interactions** (two numbers multiplied. Example: flock size × years of experience.)
- **18.7 Mean-centering** (subtract the average so zero means average. Example: experience 8 with mean 5 becomes 3.)
- **18.8 Interaction coefficient interpretation** (how much one slope changes per unit of the other. Example: each extra bird earns 2 more shillings for members.)
- **18.9 Joint F-tests of interaction terms** (tests all interactions together. Example: do institutions moderate profitability at all?)
- **18.10 Simple-slope analysis** (the slope at chosen moderator values. Example: flock size effect for members and non-members.)
- **18.11 Marginal effects** (change in outcome from a small change in a predictor. Example: one more bird adds 3 at low credit and 6 at high credit.)
- **18.12 Interaction plots** (lines showing the interaction. Example: non-parallel lines for members and non-members.)

## Chapter 19: Reliability and Validity Analysis

- **19.1 Measurement validity** (measuring what you intend to. Example: profit measured from costs and sales, not from house size.)
- **19.2 Content validity** (items cover the whole idea. Example: institutional support includes credit, extension and markets.)
- **19.3 Face validity** (questions look sensible. Example: farmers agree the questions are about their work.)
- **19.4 Construct validity** (a score behaves as theory predicts. Example: a management score rises with training.)
- **19.5 Reliability analysis** (checks that measurement is consistent. Example: similar answers when asked again.)
- **19.6 Cronbach’s alpha** (consistency of items in a scale. Example: 0.70 or higher is commonly considered acceptable.)
- **19.7 Likert-scale analysis** (analysing agree/disagree ratings. Example: 1 = strongly disagree to 5 = strongly agree.)
- **19.8 Index construction** (combining items into one score. Example: averaging five extension-service ratings.)
- **19.9 Internal consistency** (items in a scale agree with each other. Example: those rating advice useful also rate it clear.)
- **19.10 Questionnaire pre-testing** (a trial run. Example: testing on 30 farmers and rewording confusing questions.)

## Chapter 20: Robustness and Sensitivity Analysis

- **20.1 Alternative model specifications** (try other model forms. Example: with and without squared terms.)
- **20.2 Alternative variable measurements** (measure the outcome another way. Example: gross margin instead of net profit.)
- **20.3 Alternative spatial weights matrices** (change the neighbour rule. Example: 4, 6 and 8 nearest neighbours.)
- **20.4 Sensitivity to outliers** (rerun without extreme cases. Example: dropping the three largest farms.)
- **20.5 Robust standard errors** (check that significance survives. Example: training stays significant.)
- **20.6 Bootstrap sensitivity analysis** (see how results vary across resamples. Example: the training effect is positive in 98% of them.)
- **20.7 Cross-validation** (test on data not used to fit. Example: fit on 80% of farms, predict the other 20%.)
- **20.8 Model comparison** (choose using fit measures. Example: the lower AIC model.)
- **20.9 Sensitivity of technical efficiency estimates** (do scores depend on assumptions? Example: half-normal versus truncated-normal rankings.)
- **20.10 Stability of regression coefficients** (effects stay similar across versions. Example: the feed effect stays near −0.4.)

## Chapter 21: Advanced Econometric Analysis

- **21.1 Endogeneity** (a predictor is tied to the error term. Example: skilled farmers both seek training and earn more.)
- **21.2 Reverse causality** (the outcome causes the predictor. Example: profit helps farmers get credit.)
- **21.3 Omitted variable bias** (a missing factor distorts results. Example: leaving out experience inflates the training effect.)
- **21.4 Instrumental Variable Regression** (uses an outside variable that affects the predictor, and the outcome only through it. Example: distance to a training centre.)
- **21.5 Two-Stage Least Squares (2SLS)** (the usual IV method. Example: first predict training from distance, then profit from predicted training.)
- **21.6 Difference-in-Differences** (compares changes in two groups that would otherwise move alike. Example: profit change in a programme district minus a non-programme one.)
- **21.7 Propensity Score Matching** (compares similar treated and untreated cases. Example: matching trained and untrained farmers with alike age and flock size.)
- **21.8 Quantile regression** (effects at different levels of the outcome. Example: credit matters more for low-profit farms.)
- **21.9 Generalised Linear Models** (regression for yes/no or count outcomes. Example: logistic regression for making a profit or not.)
- **21.10 Dynamic econometric models** (past values affect present ones. Example: last cycle’s profit affects this cycle’s flock size.)

## Chapter 22: Panel Data Econometrics

Panel data follow the same units over several periods. This chapter is for the National Panel Survey research, not the cross-sectional broiler study.

- **22.1 Introduction to panel data** (same units over time. Example: the same households surveyed in several waves.)
- **22.2 Balanced and unbalanced panels** (all units present every period, or some missing. Example: a household drops out in wave 3.)
- **22.3 Pooled Ordinary Least Squares** (stacks all data and ignores identity. Example: treating 500 households × 3 waves as 1,500 rows.)
- **22.4 Fixed Effects Model** (compares each unit with itself, removing unchanging traits. Example: controls for a farmer’s stable ability.)
- **22.5 Random Effects Model** (treats unit differences as random and unrelated to predictors. Example: it can estimate the effect of gender.)
- **22.6 First-Difference Model** (uses change between periods. Example: change in income on change in credit.)
- **22.7 Two-way Fixed Effects** (controls for both unit and period. Example: removes a drought year that hit everyone.)
- **22.8 Hausman specification test** (helps choose fixed or random effects. Example: p < 0.05 favours fixed effects.)
- **22.9 Breusch–Pagan LM test** (chooses between pooled OLS and random effects. Example: p < 0.05 favours random effects. It differs from the test in 11.8.)
- **22.10 F-test for fixed effects** (do units differ? Example: p < 0.05 favours fixed effects over pooled OLS.)
- **22.11 Serial correlation in panel data** (errors linked over time. Example: a bad year’s effect carries into the next.)
- **22.12 Cross-sectional dependence** (units affected together. Example: a national feed price rise hits all.)
- **22.13 Clustered standard errors** (allow errors within a group to be related. Example: clustering by village.)

## Chapter 23: Survey Data Analysis

- **23.1 Sampling weights** (how many people each respondent represents. Example: 1 sampled from 20 farms gets weight 20.)
- **23.2 Stratification** (sampling within groups. Example: separate samples for urban and rural farms.)
- **23.3 Cluster sampling** (select groups, then people in them. Example: pick 20 villages, then farmers within each.)
- **23.4 Primary Sampling Units** (the groups chosen first. Example: the 20 villages.)
- **23.5 Complex survey design** (combines strata, clusters and weights. Example: a national household survey.)
- **23.6 Weighted descriptive statistics** (summaries using weights. Example: a mean that corrects for oversampling large farms.)
- **23.7 Survey-adjusted regression** (regression that respects the design. Example: `svy: regress` in Stata.)
- **23.8 Design-based standard errors** (uncertainty that reflects the design. Example: usually larger when neighbours are sampled in clusters.)

## Chapter 24: Statistical Reporting and Research Interpretation

- **24.1 Descriptive results presentation** (summary tables. Example: mean, SD, minimum and maximum of flock size.)
- **24.2 Hypothesis testing results** (report the statistic and p-value. Example: t = 2.8, p = 0.005.)
- **24.3 Regression results presentation** (a table of coefficients, errors and fit. Example: stars for significance levels, explained in a note.)
- **24.4 Spatial analysis maps** (results on a map. Example: red for high-profit clusters, blue for low.)
- **24.5 Interpretation of coefficients** (say size, direction and unit. Example: one more bird raises profit by 5 shillings, holding others fixed.)
- **24.6 Interpretation of p-values** (evidence, not importance or proof. Example: p = 0.03 is not a 97% chance the effect is real.)
- **24.7 Confidence interval interpretation** (show the uncertainty. Example: effect 5, with a 95% interval of 2 to 8.)
- **24.8 Technical efficiency reporting** (summarise the scores. Example: mean 0.72, so output could rise about 39% with the same inputs.)
- **24.9 Moderation results reporting** (coefficient, slopes and plot. Example: flock size pays more for cooperative members.)
- **24.10 Discussion of findings** (explain and compare with other studies. Example: why your training effect is smaller than others found.)
- **24.11 Research limitations** (state what the study cannot show. Example: one-time data cannot firmly prove cause.)
- **24.12 Conclusions and recommendations** (answer the objectives and advise. Example: expand extension visits if results support it.)

## Chapter 25: Statistical Software and Implementation

- **25.1 R programming for statistical analysis** (free statistics language. Example: `lm(profit ~ birds)`.)
- **25.2 Python for statistical analysis** (general language with statistics libraries. Example: `smf.ols("profit ~ birds", data=df).fit()`.)
- **25.3 Stata for econometric analysis** (paid econometrics package. Example: `regress profit birds`.)
- **25.4 Data visualisation** (charts that show patterns. Example: scatter plot of feed against weight.)
- **25.5 Regression implementation** (running the model in software. Example: fit, check diagnostics, then report.)
- **25.6 Spatial analysis using R** (mapping and spatial models. Example: packages `sf`, `spdep` and `GWmodel`.)
- **25.7 GeoDa for spatial statistics** (free point-and-click spatial tool. Example: making a LISA cluster map.)
- **25.8 Stochastic frontier estimation** (fitting SFA in software. Example: `frontier` in R or Stata.)
- **25.9 Statistical output interpretation** (reading what software prints. Example: finding coefficients, p-values and R².)
- **25.10 Reproducible research** (others can rerun your work and get the same results. Example: saved scripts and a fixed random seed.)

## Which chapters matter most

Chapters 10–20, built on the foundations in Chapters 1–9, are the most relevant to the broiler proposal. They cover its four objectives: profitability regression, spatial analysis, technical efficiency and institutional moderation.

## Examples beyond farming

The same ideas apply in health, education, transport, business and daily life. The [Data Skills Lab app](https://data-skills-lab-hoseatumaini4.vercel.app) has a second example for every topic, a picture for every chapter and R exercises.

| Chapter | Another field |
| --- | --- |
| 1 Foundations | A clinic counts visits to plan how many nurses it needs. |
| 2 Design and sampling | Sample women and men, urban and rural, so no group is left out. |
| 3 Data preparation | A clinic form rejects a birth date in the future. |
| 4 Descriptive statistics | The median wage is fairer than the mean when a few earn very much. |
| 5 Probability | Count the calls to an emergency line per hour. |
| 6 Hypothesis testing | A trial with too few women may miss an effect in women. |
| 7 Parametric tests | Compare reading scores before and after pupils get glasses. |
| 8 Non-parametric tests | Users with low vision rank three app designs. |
| 9 Correlation | More distance to a clinic goes with fewer visits. |
| 10 Regression | A transport fare rises with each kilometre. |
| 11 Diagnostics | Pupils in one class share a teacher, so their errors are related. |
| 12 Profitability | A tailor works out the gross margin on school uniforms. |
| 13 Spatial statistics | Measure walking time to school for a child with a disability. |
| 14 Spatial tests | Map pockets of low vaccination. |
| 15 GWR | Rainfall matters more for crops in dry areas. |
| 16 Frontier analysis | A clinic sees 45 patients when 50 are possible: 90% efficient. |
| 17 Frontier tests | Unreliable power makes welders less efficient. |
| 18 Moderation | The effect of study time depends on sleep. |
| 19 Reliability and validity | Use faces or words in rating scales for readers with low literacy. |
| 20 Robustness | Check that a model also works for minority groups. |
| 21 Advanced econometrics | Compare counties before and after free maternity care. |
| 22 Panel data | Losing families who move away can bias results. |
| 23 Survey analysis | Sample schools first, then pupils. |
| 24 Reporting | Add map labels so colour is not the only cue. |
| 25 Software | Shared code helps students with fewer resources. |
