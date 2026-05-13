/**
 * Hardcoded model-linked work package + assembly seed (FAB-design-May26).
 * Single source for viewer store hydration, WorkPackagesService lists, and home/dashboard fallbacks.
 *
 * Seeds are pre-populated with representative WPs and assemblies so every user
 * sees example data immediately. Additional items created at runtime via
 * `appendRuntimeFabricationForModel` are merged on top.
 */

import { DomainType, IFabItem } from '../models/assembly.model';

const westminsterModelFile = 'Westminster Pipe Demo 2024.trb';

/** Corsa / Trimble linkage for each seeded model. */
export interface ModelWpSeed {
  /** Trimble Connect file id when known; omit or use placeholder when matching by file name only. */
  modelId: string;
  modelFileName: string;
  projectId: string;
  trimbleConnectProjectId?: string;
  /** Actual TC file id for the model (stable across renames). Used as fallback when filename match fails. */
  trimbleFileId?: string;
  workPackages: IFabItem[];
  assemblies: IFabItem[];
}

// prettier-ignore
const WW_NW_001_LOOSE: number[] = [
  1980, 5981, 5963, 5859, 9081, 6071, 2529, 2532, 9082, 6064, 514, 2538, 2052, 2523, 2064, 2061, 9085, 6096, 8976, 6102,
  6081, 520, 9088, 9084, 493, 2049, 2058, 6091, 6076, 451, 496, 460, 2046, 9087, 9083, 463, 334, 2055, 2043, 1213,
  5583, 8975, 6086, 1219, 8974, 8973, 5578, 8972, 8971, 5573, 1205, 8963, 1200, 517, 484, 481, 5540, 5552, 5545, 8966,
  5557, 8969, 8968, 1210, 5530, 5535, 586, 583, 8970, 5562, 5569, 8956, 1197, 8957, 8965, 8959, 8962, 8964, 8961, 469,
  379, 1830, 1836, 2040, 1827, 1833, 1189, 1192, 5504, 5509, 1184, 5516, 8948, 8947, 5520, 8949, 5482, 8940, 8941, 5487,
  1178, 8942, 8950, 8951, 6030, 8952, 8953, 5525, 1243, 9074, 6042, 8943, 8935, 2037, 2526, 2520, 2034, 2511, 2517, 8954,
  9080, 9078, 6052, 6059, 9079, 9075, 8955, 6047, 9077, 6035, 592, 595, 589, 5499, 8938, 8936, 5477, 1175, 5492, 8944,
  8945, 2514, 2508, 2028, 9073, 2031, 9068, 9067, 5996, 6003, 6008, 6018, 6023, 9071, 499, 2022, 8934, 2004, 1977, 9063,
  9060, 2001, 1974, 5958, 5976, 3567, 8386, 2505, 9055, 9057, 1995, 5905, 5917, 5934, 5922, 2502, 9056, 9054, 9053, 9052,
  1998, 8388, 9059, 9062, 1992, 8389, 9032, 9034, 5952, 5947, 5939, 5944, 5955, 5973, 2496, 1962, 1968, 1932, 1959, 2499,
  1965, 1971, 3573, 532, 502, 9072, 367, 2019, 9070, 370, 2025, 2016, 1165, 6013, 8931, 8932, 8933, 5472, 1170, 5467,
  8930, 1929, 1956, 1944, 529, 5912, 5929, 526, 8468, 8474, 457, 580, 454, 1824, 5441, 8924, 5419, 8915, 8923, 445,
  577, 442, 466, 607, 1821, 1162, 8926, 8927, 1149, 1157, 1152, 5424, 5451, 5446, 5434, 5429, 478, 490, 5462, 5458,
  8914, 8928, 8917, 8919, 8921, 8920, 8922, 8929, 475, 448, 487, 472, 1557, 4030, 4035, 1566, 1554, 8486, 3815, 8349,
  8351, 8355, 8356, 3515, 8344, 3387, 3397, 3402, 3407, 7492, 130, 301, 1542, 1539, 4015, 1551, 8482, 4020, 8483, 8271,
  8273, 8287, 8288, 8285, 8286, 8178, 8179, 3256, 3266, 3261, 3314, 3319, 3271, 562, 8222, 3462, 8367, 3281, 8368, 3452,
  3447, 3492, 8361, 8223, 8225, 8227, 8229, 8233, 8231, 8359, 5880, 5895, 5900, 9045, 5875, 9046, 5864, 5890, 5885, 9039,
  9042, 3467, 3442, 3472, 3437, 3482, 3432, 3427, 9050, 9048, 9051, 9049, 9047, 5870, 298, 295, 565, 121, 4065, 8499,
  4070, 8488, 8489, 4043, 8498, 8491, 8494, 668, 8497, 118, 4058, 4048, 4053, 289, 100, 286, 1572, 682, 8502, 8503,
  8504, 8505, 685, 1503, 691, 671, 8496, 677, 8493, 8495, 1506, 4082, 256, 8506, 8507, 8508, 8509, 4101, 4106, 3870,
  4075, 4086, 4091, 8463, 88, 85, 253, 250, 4111, 2789, 4116, 82, 97, 4126, 4121, 4133, 4138, 696, 709, 8510,
  4150, 4143, 8511, 699, 8521, 8523, 8524, 8520, 8513, 8519, 8516, 8517, 94, 1689, 1581, 712, 717, 8525, 4154, 8526,
  4159, 8527, 8528, 8529, 4164, 8530, 4179, 8462, 4174, 91, 1686, 283, 8532, 8518, 704, 8531, 292, 79, 8460, 3855,
  3860, 1563, 1548, 8461, 8440, 1560, 1500, 1569, 4096, 1545, 2373, 2367, 8464, 8439, 3780, 8438, 3768, 3775, 8817, 8815,
  52, 1683, 1707, 8816, 8814, 1704, 1701, 8812, 8813, 8819, 8820, 49, 1710, 1713, 1698, 8818, 8811, 8809, 8808, 8807,
  8810, 8806, 8801, 8803, 8804, 8798, 8800, 8796, 8797, 8799, 8805, 73, 1575, 1578, 2364, 2370, 1695, 4169, 8515, 5011,
  5018, 1692, 5023, 5030, 5035, 5040, 5050, 5055, 1041, 1046, 4948, 5045, 1033, 5006, 5001, 4996, 8795, 1038, 4975, 4980,
  4985, 4992, 8790, 4953, 8791, 4968, 8793, 1025, 1028, 4963, 4958, 43, 76, 39, 1941, 1953, 3985, 3890, 8899, 523,
  1950, 1935, 1938, 8902, 619, 394, 1767, 5339, 5346, 8475, 1947, 8901, 325, 1785, 1761, 5322, 1776, 8898, 5329, 568,
  622, 8458, 550, 547, 559, 556, 4000, 1758, 553, 3833, 4005, 3838, 3828, 1764, 5312, 5317, 8478, 8454, 1527, 1512,
  8477, 8453, 1524, 1509, 3995, 8479, 8455, 1536, 1521, 8476, 436, 8897, 8900, 1782, 1770, 1773, 439, 8890, 5293, 1116,
  1779, 1119, 1124, 5307, 8894, 8895, 8896, 5334, 5302, 8893, 8892, 8891, 5297, 8889, 5286, 8884, 1111, 1106, 8883, 574,
  412, 8887, 5281, 8877, 8885, 1103, 8878, 8886, 8880, 8882, 571, 376, 319, 322, 430, 433, 418, 5254, 5259, 331,
  5276, 5264, 5269, 406, 328, 421, 427, 391, 409, 403, 400, 415, 610, 541, 8467, 3990, 1518, 3885, 1533, 8843,
  1515, 538, 1530, 1725, 8846, 5130, 8845, 5137, 2418, 1719, 2424, 5118, 8842, 5125, 2415, 1731, 2421, 8869, 8872, 5205,
  8868, 5212, 310, 340, 307, 337, 4919, 1012, 4907, 4912, 8770, 8771, 8773, 8775, 8776, 4923, 1007, 8777, 4928, 4933,
  4938, 8769, 1749, 4943, 1680, 313, 8783, 1015, 4902, 8780, 8782, 8785, 8784, 999, 4885, 4890, 1002, 8778, 4895, 8779,
  4880, 8786, 8787, 8788, 1020, 8789, 1743, 535, 1755, 1737, 1740, 5217, 8871, 5224, 8473, 8452, 1746, 1677, 1752, 5234,
  5239, 5244, 5249, 8873, 8875, 8874, 8876, 316, 544, 343, 364, 5113, 1722, 1716, 511, 5142, 8834, 8835, 8828, 8841,
  8844, 8840, 8838, 8837, 1067, 8836, 1064, 1072, 8839, 5092, 5099, 1054, 1059, 5108, 5103, 424, 5082, 8831, 5087, 8821,
  8822, 5060, 8830, 8833, 1051, 5075, 8824, 8829, 5065, 8827, 5070, 382, 8826, 388, 385, 397, 373, 1734, 1728, 5200,
  1093, 1098, 1090, 8847, 8859, 8860, 8857, 5229, 8853, 8854, 1085, 1080, 8867, 8870, 8865, 8866, 8863, 8861, 8864, 8862,
  5169, 5174, 5179, 355, 5195, 5186, 5190, 5152, 8855, 8852, 5157, 1077, 8850, 5162, 8856, 5147, 8848, 2782, 7487, 7495,
  8296, 9387,
];

// prettier-ignore
const WW_NW_002_LOOSE: number[] = [
  1264, 9119, 1261, 9118, 6425, 9117, 6421, 6414, 6409, 6404, 1248, 9116, 9104, 9114, 9111, 1251, 9110, 6392, 6387, 6382,
  9112, 9109, 6397, 9107, 9105, 9113, 2661, 2718, 2658, 5839, 6330, 2715, 1488, 8176, 8456, 8186, 3012, 3006, 3291, 3311,
  2934, 2928, 2931, 3800, 3792, 3843, 3797, 3846, 3787, 638, 7524, 7529, 7519, 7441, 7446, 7457, 7454, 7427, 7411, 7416,
  6244, 6189, 1482, 6109, 6114, 46, 5836, 5817, 5822, 5827, 5830, 7460, 7465, 7468, 5833, 7476, 7471, 7479, 7807, 7812,
  7833, 7820, 7837, 7834, 7827, 7815, 7830, 8113, 8116, 7796, 7582, 7588, 7577, 7585, 7794, 7591, 7622, 7616, 7611, 7619,
  2795, 7532, 9395, 9398, 9452, 9475, 2914, 2925, 2919, 2922, 2877, 9453, 9392, 9393, 9394, 2790, 9390, 662, 656, 659,
  2819, 2822, 2825, 9417, 9418, 2872, 2800, 2810, 2813, 2816, 2805, 9414, 9419, 2787, 9384, 8246, 8409, 7950, 7942, 7947,
  9463, 7988, 7979, 7958, 7953, 9404, 8100, 7939, 7931, 7936, 8103, 7969, 7985, 7982, 7976, 9462, 8097, 9464, 8092, 9474,
  7964, 7961, 9461, 9460, 9385, 2783, 2780, 2784, 9025, 2781, 9386, 7896, 8024, 8021, 9403, 8011, 616, 2403, 280, 2409,
  2397, 1620, 1641, 1617, 4746, 8737, 5363, 4714, 8733, 4721, 1614, 277, 1638, 211, 184, 1602, 1599, 274, 1611, 4741,
  4709, 8730, 8442, 8443, 1635, 1608, 8728, 238, 1653, 235, 8762, 8763, 8766, 4768, 8761, 1665, 4826, 4870, 4843, 4865,
  986, 989, 4816, 4800, 4812, 4805, 994, 4821, 8760, 8759, 8758, 8756, 8757, 8755, 4795, 8742, 8753, 8747, 981, 8750,
  976, 8751, 8749, 8748, 4778, 4783, 973, 8745, 4788, 8752, 4773, 8743, 3181, 8261, 8262, 3176, 247, 241, 7509, 600,
  601, 613, 244, 8195, 8198, 8201, 8192, 8189, 8204, 9389, 3171, 8243, 8238, 3084, 3166, 8237, 3099, 8242, 9388, 3201,
  3191, 8263, 8265, 8275, 8276, 3146, 3161, 8260, 8257, 3196, 3186, 1605, 1797, 2427, 4704, 4699, 4694, 8393, 1129, 1134,
  8907, 8729, 5380, 8727, 8906, 1989, 2013, 1986, 5368, 5375, 5351, 5358, 9066, 3865, 8905, 8400, 8904, 8903, 3251, 8267,
  8269, 8283, 8284, 8236, 3216, 3246, 3231, 8282, 3236, 3241, 8241, 8256, 8259, 8279, 2010, 1983, 9058, 5991, 9065, 5968,
  5986, 9026, 7482, 2007, 9061, 9064, 7671, 7658, 7670, 3003, 2983, 2997, 3000, 2991, 2988, 2994, 8173, 7644, 9484, 9456,
  7630, 7641, 8300, 9424, 7845, 7840, 7859, 7848, 7851, 7856, 9455, 8065, 8055, 8068, 2909, 8060, 9468, 9469, 9472, 9457,
  7608, 9420, 7605, 7602, 7594, 7599, 7638, 7635, 9423, 7625, 6194, 6199, 6202, 9093, 6212, 8313, 602, 7891, 7887, 7899,
  7902, 7905, 7908, 7995, 7999, 8016, 8027, 2881, 8030, 9458, 7883, 2895, 9465, 7991, 8447, 9090, 9410, 8008, 7928, 2885,
  9459, 2906, 2889, 2892, 2899, 2903, 9466, 8071, 8076, 8079, 8082, 7868, 7865, 7862, 7874, 7871, 8087, 9473, 9405, 7545,
  9401, 8108, 7552, 8306, 9411, 8305, 7919, 7911, 9402, 7877, 7557, 9407, 7925, 7922, 7916, 8005, 8002, 7880, 7567, 9408,
  7572, 7562, 9406, 9412, 6205, 6226, 6218, 6215, 9092, 6237, 9478, 6241, 6232, 6240, 6227, 6142, 6133, 2655, 2652, 2712,
  1920, 3298, 8301, 27, 3303, 8302, 2640, 2637, 2067, 2643, 2073, 9027, 6294, 6297, 6291, 6125, 6117, 6122, 6274, 9098,
  6284, 9097, 6279, 9095, 9033, 9096, 9035, 6247, 6254, 9037, 6259, 6262, 6265, 6268, 6270, 8315, 603, 16, 8303, 8304,
  22, 6223, 6150, 2649, 9091, 6169, 6166, 8410, 6163, 9030, 2634, 6180, 2070, 6186, 6183, 6157, 2535, 6160, 9031, 6145,
  3308, 2646, 2631, 9094, 6177, 1233, 6172, 8394, 3550, 8312, 6138, 6141, 6128, 3329, 9036, 8311, 3324, 8297, 1923, 9038,
  1238, 2541, 9089, 1926, 5854, 112, 151, 145, 8544, 8533, 4211, 4216, 8546, 735, 4228, 4221, 8547, 8548, 4232, 8534,
  4189, 8543, 722, 4204, 8536, 8542, 4194, 4199, 8539, 8540, 725, 8541, 175, 1806, 1590, 4242, 4247, 8538, 58, 738,
  4237, 4184, 8549, 8550, 8551, 8552, 743, 8553, 730, 8725, 8726, 55, 3880, 3875, 142, 148, 67, 157, 169, 139,
  127, 64, 160, 166, 1794, 2433, 8908, 1139, 271, 8911, 172, 1803, 1587, 8465, 8466, 1584, 2430, 1800, 1812, 5392,
  5385, 8910, 61, 268, 304, 133, 8459, 1809, 5409, 8484, 4025, 8485, 1788, 1791, 2439, 1144, 8909, 8375, 3520, 8913,
  8374, 2436, 8912, 5397, 5404, 3823, 3825, 3813, 8278, 8281, 8295, 3818, 8258, 8255, 8277, 8280, 8353, 8354, 8211, 8210,
  8209, 8208, 8207, 3487, 8373, 8370, 8347, 3477, 8348, 8346, 8358, 8357, 8365, 8212, 3497, 8216, 8214, 8213, 3457, 8363,
  8364, 8215, 8369, 3074, 8235, 3089, 3079, 8240, 3094, 3136, 3151, 3141, 3156, 3068, 3057, 3051, 3040, 8220, 8219, 8217,
  3508, 3206, 3221, 3211, 3382, 3392, 3226, 3034, 3028, 3276, 3502, 3422, 3417, 3412, 3808, 7506, 7503, 2785, 3063, 7498,
  3046, 8218, 8221, 1818, 8441, 1815, 4010, 5414, 8480, 8481, 8366, 154, 136, 124, 163, 109, 2777, 2778, 3598, 7419,
  7424, 8446, 9382, 9383, 2786, 7449, 7647, 8399, 653, 8487,
];

// prettier-ignore
const WW_NW_003_LOOSE: number[] = [
  2544, 1349, 1308, 9169, 6631, 6624, 9149, 9151, 9153, 1318, 9154, 9168, 6542, 9170, 9171, 6635, 1300, 6530, 6535, 9178,
  9172, 6640, 1313, 9173, 9167, 1303, 2121, 2124, 2559, 2130, 9174, 6645, 9175, 6657, 9176, 2100, 2118, 2697, 6320, 2115,
  2694, 2670, 9028, 9102, 9166, 9165, 9164, 6592, 6597, 6600, 6603, 6608, 6613, 9160, 6616, 6619, 2667, 2097, 2112, 2109,
  2094, 6567, 6587, 6582, 9159, 6562, 9163, 9162, 9158, 2106, 2091, 6552, 6557, 6577, 9161, 9157, 6572, 2556, 2127, 2103,
  2088, 2553, 2136, 9180, 9148, 9177, 6650, 9179, 6662, 6667, 9156, 2133, 2550, 2547, 6674, 9181, 9146, 9147, 6525, 9145,
  1295, 1290, 6520, 9144, 6515, 9143, 9142, 1287, 6511, 9141, 6504, 9140, 6499, 6494, 9129, 9138, 1282, 9135, 1277, 9134,
  6547, 6482, 6487, 1274, 9136, 9132, 9130, 9137, 2691, 9126, 6445, 6461, 6455, 6458, 9125, 6450, 2664, 2724, 2079, 9127,
  6325, 9128, 2076, 9122, 6435, 1269, 9121, 9120, 6430, 9124, 9123, 6440, 1256, 2085, 6466, 6471, 6474, 6477, 2721, 2082,
  9103, 4317, 8583, 8572, 4322, 8573, 4300, 8582, 199, 196, 217, 795, 70, 1650, 187, 259, 232, 1647, 229, 1644,
  265, 7706, 7696, 7775, 7770, 7778, 7691, 7781, 7786, 7742, 7750, 7747, 7764, 7756, 7761, 7730, 7725, 7733, 7736, 7739,
  7753, 1491, 1485, 1494, 3023, 3018, 8182, 8184, 1497, 8181, 8180, 9428, 9434, 9445, 9430, 9433, 2861, 9446, 9448, 9451,
  2828, 2937, 2951, 2954, 2957, 2942, 2945, 2948, 2960, 2971, 2968, 2965, 2974, 2977, 2980, 3286, 9441, 9444, 9436, 2844,
  2838, 2841, 9440, 632, 3803, 3849, 3852, 4040, 3765, 3762, 7430, 7435, 7438, 7514, 7799, 7804, 8039, 8044, 8047, 8050,
  7791, 8119, 8124, 8127, 8133, 8130, 7701, 8036, 8033, 7688, 7685, 7680, 8136, 8166, 8172, 8169, 8152, 8142, 8149, 8160,
  8163, 8155, 8139, 7677, 7663, 7674, 7722, 7716, 7711, 7719, 7767, 8245, 599, 2779, 598, 7655, 7652, 9427, 9400, 2867,
  9447, 9476, 9477, 9480, 9467, 9429, 9454, 9481, 7537, 7542, 9397, 8299, 9399, 9425, 9482, 9483, 9426, 2833, 9439, 2847,
  2850, 2853, 9435, 2856, 2788, 647, 644, 650, 8450, 8449, 665, 8451, 787, 4334, 8585, 4327, 8586, 8587, 790, 4338,
  8588, 4343, 8589, 8590, 774, 4310, 8575, 8581, 4306, 8578, 777, 8580, 782, 115, 205, 604, 202, 1632, 4348, 8591,
  8592, 8577, 4758, 8739, 4763, 4736, 1629, 8741, 181, 193, 178, 190, 1626, 1674, 1662, 8736, 4875, 4753, 8445, 8740,
  4848, 4731, 8735, 8444, 106, 103, 1671, 4860, 2406, 4853, 8738, 8767, 1659, 1656, 1668, 2400, 4831, 8764, 8734, 4838,
  226, 214, 761, 4286, 8567, 8564, 8554, 4269, 4274, 8566, 4279, 4257, 8555, 8563, 748, 8557, 4262, 8562, 4726, 751,
  8560, 1623, 2412, 764, 8568, 8569, 4290, 8570, 8571, 4295, 8561, 8559, 756, 769, 4252, 8731, 8732, 208, 223, 8765,
  8768,
];

// prettier-ignore
const WW_NW_004_LOOSE: number[] = [
  3703, 8436, 3672, 3718, 37, 3724, 3721, 3696, 8430, 3676, 2442, 1845, 1857, 8698, 940, 8689, 8701, 8700, 8702, 943,
  8703, 8697, 8690, 8696, 8692, 8694, 930, 8695, 935, 8704, 8705, 948, 5627, 8984, 5600, 8983, 8980, 5593, 8978, 5588,
  1842, 1854, 8979, 8977, 8712, 8709, 8714, 8706, 8716, 8715, 8707, 8718, 8719, 8720, 8713, 8721, 8722, 8723, 1848, 1851,
  8711, 8981, 8724, 8982, 1839, 1860, 4680, 4684, 953, 4689, 5607, 5617, 5612, 5622, 4615, 1224, 4620, 4625, 4632, 4636,
  4598, 4608, 4603, 2457, 4641, 4668, 4673, 1227, 4663, 4651, 4656, 4646, 1230, 963, 968, 958, 3578, 8402, 3583, 8403,
  8401, 3560, 3640, 8380, 3555, 3689, 3727, 8437, 3730, 34, 36, 3715, 35, 3545, 8435, 3709, 8434, 3655, 3662, 3652,
  8431, 3643, 3650, 3712, 8433, 38, 3680, 3665, 8432, 32, 3668, 33, 8292, 8396, 2175, 2181, 6827, 6796, 9212, 2169,
  2154, 9207, 6786, 6781, 2562, 2145, 1346, 6691, 9187, 9192, 9182, 6679, 9186, 1323, 9184, 6684, 6696, 9193, 9195, 6703,
  9196, 9190, 1326, 1331, 9191, 5849, 2703, 2676, 6315, 2142, 2139, 2148, 6729, 6739, 6723, 6718, 6726, 6734, 6749, 6752,
  6744, 1336, 9189, 6708, 9197, 9198, 1341, 9199, 9200, 9201, 6713, 9202, 2151, 9203, 9029, 2673, 2700, 8427, 3635, 3630,
  8426, 5844, 9101, 8424, 3603, 8414, 3616, 8421, 8425, 8416, 3623, 8417, 8411, 8418, 3609, 8406, 3588, 8407, 3593, 8405,
  8381, 3533, 8379, 3525, 8378, 3538, 8382, 8383, 262, 220, 3684, 3706, 8429,
];

// prettier-ignore
const WW_NW_005_LOOSE: number[] = [
  2205, 2211, 2202, 2217, 2220, 6938, 9258, 6943, 9256, 9259, 6933, 6907, 9243, 2199, 1396, 9254, 9248, 9255, 6928, 1386,
  1391, 6923, 9253, 9252, 1401, 6919, 6912, 9251, 9249, 6902, 9245, 1381, 1378, 6895, 9247, 9241, 9244, 9239, 6890, 2625,
  2622, 8993, 6310, 6359, 8995, 8992, 5655, 5660, 5650, 6338, 5663, 6354, 6344, 6347, 2688, 2628, 6362, 8994, 5681, 6341,
  8991, 2685, 6335, 6300, 6305, 6350, 2682, 6353, 2187, 6817, 6771, 2160, 9215, 9208, 2709, 6375, 6365, 6381, 6370, 6378,
  2184, 6822, 6766, 2157, 9206, 9216, 2451, 2466, 8324, 3345, 8334, 8331, 3358, 5719, 5729, 2448, 9008, 9006, 2445, 5724,
  5714, 9007, 9005, 2463, 2460, 3377, 3372, 8336, 8337, 8339, 8326, 8335, 3365, 8321, 8327, 8328, 3351, 2178, 6812, 9213,
  6806, 6809, 6801, 8986, 2172, 9211, 2679, 2706, 6760, 9204, 6791, 6763, 9100, 6755, 9205,
];

// prettier-ignore
const WW_NW_006_LOOSE: number[] = [
  2349, 2292, 2355, 2361, 2337, 2343, 2340, 2331, 813, 816, 821, 800, 803, 808, 2346, 2358, 2334, 2610, 7306, 7301,
  7311, 7316, 9353, 9354, 9333, 9341, 8997, 4365, 4370, 4375, 4382, 4386, 4391, 4353, 4358, 7262, 7267, 4396, 7279, 2619,
  7272, 7284, 8602, 8593, 8604, 8605, 8606, 8594, 8601, 8600, 8596, 8607, 8608, 9344, 9347, 8599, 8610, 8611, 8609, 8598,
  7289, 9348, 9349, 9351, 7296, 2289, 2352, 7184, 1472, 7179, 7189, 9332, 9330, 1477, 9328, 9329, 9331, 2286, 1469, 9325,
  7170, 1456, 1459, 1464, 7141, 7136, 9322, 7153, 9313, 7131, 9312, 9321, 7146, 9315, 9327, 7174, 9326, 7163, 9324, 7158,
  9319, 9318, 9317, 9320, 2607, 2616, 9350, 9352, 2322, 2325, 829, 2328, 2595, 4413, 4418, 4423, 4430, 4434, 4401, 4406,
  7228, 4439, 4444, 7245, 7233, 7240, 8612, 8622, 839, 8625, 8624, 8627, 8626, 8613, 8621, 826, 8618, 8620, 8615, 834,
  8619, 842, 8628, 847, 8629, 8630, 8631, 8617, 2604, 2613, 9340, 9339, 2601, 7250, 9342, 7257, 9336, 2394, 1593, 865,
  4483, 8645, 868, 4466, 8642, 8632, 8633, 4449, 8641, 4471, 8644, 4476, 852, 4454, 8635, 8640, 4459, 8638, 8646, 4487,
  8647, 4492, 8648, 855, 8639, 860, 2319, 2310, 873, 4497, 7206, 8649, 8650, 8651, 2316, 8637, 2592, 2313, 2304, 2598,
  7199, 7216, 7211, 7223, 2307, 9334, 2301, 1869, 9343, 9337, 9335, 1866, 2298, 8998, 9338, 1863, 2295, 2382, 1875, 1872,
  5691, 5696, 8392, 5686, 8472, 3971, 1887, 8395, 7408, 7403, 7194, 8471, 3978, 2391, 2493, 1890, 2490, 9002, 9381, 3340,
  8318, 3736, 3119, 3733, 3748, 3104, 8251, 3745, 8254, 3739, 3124, 3742, 8253, 3750, 3109, 3753, 8249, 8250, 3756, 3759,
  3114, 3950, 3939, 3953, 8247, 8248, 3947, 3914, 3934, 3919, 8987, 8990, 2388, 8317, 2379, 5637, 5632, 8989, 3944, 8469,
  3910, 8470, 2376, 8988, 3933, 5647, 3930, 5666, 5671, 5674, 5677, 5680, 8289, 3334, 2385, 3965, 3962, 3968, 3961, 3956,
  3925, 3129, 3922, 3895, 3902, 3905, 3913, 8985, 629, 627, 628, 626, 631, 625, 630, 2589, 2241, 2271, 2250, 1453,
  1430, 1438, 1448, 1443, 1433, 7041, 9291, 7053, 9294, 7046, 9295, 7029, 9286, 9290, 9296, 7034, 9288, 7057, 9297, 9301,
  9298, 7062, 9299, 9293, 9300, 9302, 7067, 9305, 7094, 7072, 2268, 2265, 2244, 2262, 9303, 9304, 2259, 2277, 2274, 2283,
  2280, 2247, 7089, 7099, 2586, 2577, 2256, 7077, 7084, 2253, 6885, 6880, 1373, 1368, 6875, 1365, 6864, 6854, 6871, 6859,
  1360, 1352, 6832, 6847, 1355, 6837, 6842, 7126, 9311, 9308, 7121, 9307, 9214, 7116, 9237, 9238, 7104, 9306, 9309, 2196,
  9230, 9234, 9235, 9232, 9233, 9236, 7111, 9224, 9227, 9231, 9217, 9229, 9218, 9226, 9220, 9225, 9223, 9222, 2583, 2574,
  9310, 9210, 1427, 6972, 9266, 6960, 9270, 6965, 9272, 9273, 1417, 6976, 9274, 6981, 9276, 9275, 9260, 6948, 9265, 1404,
  9262, 6953, 9268, 1407, 9269, 1412, 2580, 2571, 2238, 2232, 7005, 7017, 7024, 7012, 2565, 2568, 2226, 2229, 2235, 2208,
  2214, 1422, 6986, 6993, 7000, 9282, 9284, 9257, 9278, 2223, 9277, 9264, 9280, 2193, 9283, 2166, 6776, 2190, 2163, 9285,
  9209, 9279, 9281, 9099, 5642, 8996, 1884, 5704, 2487, 5699, 2774, 2771, 1881, 2484, 1878, 1917, 1914, 4519, 4524, 4529,
  4536, 4540, 4512, 4502, 4507, 4545, 5709, 1893, 917, 920, 4579, 907, 912, 4562, 4567, 4572, 4583, 4588, 4550, 4555,
  5734, 5739, 1911, 1902, 1908, 925, 4593, 5744, 5749, 2475, 2481, 2472, 1896, 1905, 1899, 2478, 2469, 5766, 5754, 5761,
  7369, 7386, 7381, 7398, 9377, 9378, 9003, 9022, 9379, 9380, 9375, 9376, 1596, 891, 894, 899, 5788, 5807, 5800, 5812,
  5795, 8662, 8652, 8664, 8665, 8666, 8667, 8661, 8653, 8655, 8658, 8660, 8659, 878, 881, 886, 8668, 8669, 8657, 9024,
  9020, 9023, 9021, 9001, 8999, 9014, 8679, 8681, 8670, 8683, 8682, 8671, 8678, 9009, 904, 8673, 8677, 8675, 8684, 8685,
  8676, 8686, 8688, 9012, 8687, 9017, 9013, 9004, 5778, 2454, 5771, 5783, 9000, 9016, 9018, 9015, 9019, 2759, 2756, 2765,
  2768, 2753, 7393, 7359, 7364, 7376, 2745, 7354, 2735, 2740, 7345, 2750, 7349, 7338, 7333, 2730, 2727, 7326, 7321, 2762,
  9359, 9372, 9370, 9371, 9364, 9373, 9374, 9365, 9357, 9363, 9369, 9368, 9367, 9361, 9360, 9355,
];

function westminsterLoose(wpId: string, suffixes: number[]): IFabItem[] {
  const prefix = 'rsMneTzaHKY.trb-';
  return [{
    fabItemType: 'loose' as const,
    id: `loose-${wpId}`,
    name: 'Loose Parts',
    workPackageId: wpId,
    children: suffixes.map(s => {
      const eid = `${prefix}${s}`;
      return {
        fabItemType: 'lc' as const,
        id: `lc-${wpId}-${eid}`,
        name: eid,
        itemIds: [eid],
        workPackageId: wpId,
      } as IFabItem;
    }),
  } as IFabItem];
}

function buildWestminsterSeed(): ModelWpSeed {
  return {
    modelId: 'westminster-seed',
    modelFileName: westminsterModelFile,
    projectId: 'PROJ-001',
    trimbleConnectProjectId: 'yo3lngPShY4',
    trimbleFileId: 'rsMneTzaHKY',
    workPackages: [
      {
        fabItemType: 'wp',
        id: 'wp-1778587255128-1dxcp0',
        name: 'WW-NW-001',
        workPackageColor: '#2C3E8C',
        fabDataWorkPackage: { status: 'In Progress' },
        deliveryDate: new Date('2026-05-15T00:00:00.000Z'),
        createdDate: new Date('2026-05-12T12:00:55.128Z'),
        workshopSlug: 'pipe-shop',
        tags: ['Level 4', 'North Wing', 'Hot Water'],
        materials: ['Carbon', 'Copper'],
        children: westminsterLoose('wp-1778587255128-1dxcp0', WW_NW_001_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1778587269151-wv2mqf',
        name: 'WW-NW-002',
        workPackageColor: '#D35400',
        fabDataWorkPackage: { status: 'Ready' },
        deliveryDate: new Date('2026-05-22T00:00:00.000Z'),
        createdDate: new Date('2026-05-12T12:01:09.151Z'),
        workshopSlug: 'pipe-shop',
        tags: ['Level 4', 'North Wing', 'Chilled Water'],
        materials: ['Stainless', 'Copper', 'PVC'],
        children: westminsterLoose('wp-1778587269151-wv2mqf', WW_NW_002_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1778587280747-2nky13',
        name: 'WW-NW-003',
        workPackageColor: '#00CEC9',
        fabDataWorkPackage: { status: 'Draft' },
        deliveryDate: new Date('2026-05-30T00:00:00.000Z'),
        createdDate: new Date('2026-05-12T12:01:20.747Z'),
        workshopSlug: 'pipe-shop',
        tags: ['Level 3', 'North Wing', 'Sanitary'],
        materials: ['Carbon', 'Malleable'],
        children: westminsterLoose('wp-1778587280747-2nky13', WW_NW_003_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1778587294329-ro3ovy',
        name: 'WW-NW-004',
        workPackageColor: '#6F1E51',
        fabDataWorkPackage: { status: 'At Risk' },
        deliveryDate: new Date('2026-05-31T00:00:00.000Z'),
        createdDate: new Date('2026-05-12T12:01:34.329Z'),
        workshopSlug: 'pipe-shop',
        tags: ['Level 3', 'Bathrooms', 'Waste'],
        materials: ['Alloy', 'Carbon'],
        children: westminsterLoose('wp-1778587294329-ro3ovy', WW_NW_004_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1778587308151-t427k7',
        name: 'WW-NW-005',
        workPackageColor: '#A3CB38',
        fabDataWorkPackage: { status: 'Draft' },
        deliveryDate: new Date('2026-06-01T00:00:00.000Z'),
        createdDate: new Date('2026-05-12T12:01:48.151Z'),
        workshopSlug: 'pipe-shop',
        tags: ['Level 2', 'North Wing', 'Gas'],
        materials: ['Carbon', 'Copper'],
        children: westminsterLoose('wp-1778587308151-t427k7', WW_NW_005_LOOSE),
      },
      {
        fabItemType: 'wp',
        id: 'wp-1778587320210-snxr1q',
        name: 'WW-NW-006',
        workPackageColor: '#0984E3',
        fabDataWorkPackage: { status: 'Hold' },
        deliveryDate: new Date('2026-06-06T00:00:00.000Z'),
        createdDate: new Date('2026-05-12T12:02:00.210Z'),
        workshopSlug: 'pipe-shop',
        tags: ['Level 1', 'Mechanical Room', 'Chilled Water'],
        materials: ['Copper', 'Malleable'],
        children: westminsterLoose('wp-1778587320210-snxr1q', WW_NW_006_LOOSE),
      },
    ],
    assemblies: [
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:TB-4-02',
        name: 'TB-4-02',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: ['rsMneTzaHKY.trb-2789'],
        assemblyColor: '#FDCB6E',
        fabDataAssembly: { ready: false },
        materials: ['Aluminum'],
        workPackageId: 'wp-1778587255128-1dxcp0',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWR-002',
        name: 'HWR-002',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-647', 'rsMneTzaHKY.trb-2788', 'rsMneTzaHKY.trb-3803',
          'rsMneTzaHKY.trb-3849', 'rsMneTzaHKY.trb-3852', 'rsMneTzaHKY.trb-4040',
          'rsMneTzaHKY.trb-8449', 'rsMneTzaHKY.trb-8450',
        ],
        assemblyColor: '#F39C12',
        fabDataAssembly: { ready: false },
        materials: ['Carbon'],
        workPackageId: 'wp-1778587280747-2nky13',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWS-001',
        name: 'HWS-001',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-2777', 'rsMneTzaHKY.trb-2778', 'rsMneTzaHKY.trb-3598',
          'rsMneTzaHKY.trb-3792', 'rsMneTzaHKY.trb-3797', 'rsMneTzaHKY.trb-3800',
          'rsMneTzaHKY.trb-7411', 'rsMneTzaHKY.trb-7416', 'rsMneTzaHKY.trb-7419',
          'rsMneTzaHKY.trb-7424', 'rsMneTzaHKY.trb-7427', 'rsMneTzaHKY.trb-8409',
          'rsMneTzaHKY.trb-8446', 'rsMneTzaHKY.trb-9382', 'rsMneTzaHKY.trb-9383',
        ],
        assemblyColor: '#1ABC9C',
        fabDataAssembly: { ready: false },
        materials: ['Aluminum'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWR-001',
        name: 'HWR-001',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-2786', 'rsMneTzaHKY.trb-2787', 'rsMneTzaHKY.trb-3787',
          'rsMneTzaHKY.trb-3843', 'rsMneTzaHKY.trb-3846', 'rsMneTzaHKY.trb-7441',
          'rsMneTzaHKY.trb-7446', 'rsMneTzaHKY.trb-7449', 'rsMneTzaHKY.trb-7454',
          'rsMneTzaHKY.trb-7647', 'rsMneTzaHKY.trb-8246', 'rsMneTzaHKY.trb-8399',
          'rsMneTzaHKY.trb-9384',
        ],
        assemblyColor: '#6C5CE7',
        fabDataAssembly: { ready: false },
        materials: ['Stainless', 'Copper'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWS-002',
        name: 'HWS-002',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-665', 'rsMneTzaHKY.trb-2779', 'rsMneTzaHKY.trb-7430',
          'rsMneTzaHKY.trb-7435', 'rsMneTzaHKY.trb-8451',
        ],
        assemblyColor: '#E84393',
        fabDataAssembly: { ready: false },
        materials: ['Malleable', 'Aluminum'],
        workPackageId: 'wp-1778587280747-2nky13',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWR-004',
        name: 'HWR-004',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-2784', 'rsMneTzaHKY.trb-5822', 'rsMneTzaHKY.trb-5833',
          'rsMneTzaHKY.trb-5836', 'rsMneTzaHKY.trb-9025', 'rsMneTzaHKY.trb-9389',
        ],
        assemblyColor: '#27AE60',
        fabDataAssembly: { ready: false },
        materials: ['PVC'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWR-003',
        name: 'HWR-003',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-653', 'rsMneTzaHKY.trb-2783', 'rsMneTzaHKY.trb-5817',
          'rsMneTzaHKY.trb-5830', 'rsMneTzaHKY.trb-8487',
        ],
        assemblyColor: '#9B59B6',
        fabDataAssembly: { ready: false },
        materials: ['Alloy', 'Carbon'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWS-003',
        name: 'HWS-003',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-659', 'rsMneTzaHKY.trb-2780', 'rsMneTzaHKY.trb-7460',
          'rsMneTzaHKY.trb-7465', 'rsMneTzaHKY.trb-9385',
        ],
        assemblyColor: '#00BCD4',
        fabDataAssembly: { ready: false },
        materials: ['Copper'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWS-004',
        name: 'HWS-004',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-2781', 'rsMneTzaHKY.trb-7471', 'rsMneTzaHKY.trb-7476',
          'rsMneTzaHKY.trb-7479', 'rsMneTzaHKY.trb-9386', 'rsMneTzaHKY.trb-9388',
        ],
        assemblyColor: '#E67E22',
        fabDataAssembly: { ready: false },
        materials: ['Stainless', 'Copper'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWR-005',
        name: 'HWR-005',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-2785', 'rsMneTzaHKY.trb-7498', 'rsMneTzaHKY.trb-7506',
          'rsMneTzaHKY.trb-9026',
        ],
        assemblyColor: '#D63031',
        fabDataAssembly: { ready: false },
        materials: ['Aluminum', 'PVC'],
        workPackageId: 'wp-1778587269151-wv2mqf',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:HWS-005',
        name: 'HWS-005',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-2782', 'rsMneTzaHKY.trb-7487', 'rsMneTzaHKY.trb-7492',
          'rsMneTzaHKY.trb-7495', 'rsMneTzaHKY.trb-8296', 'rsMneTzaHKY.trb-9387',
        ],
        assemblyColor: '#3F51B5',
        fabDataAssembly: { ready: false },
        materials: ['Carbon'],
        workPackageId: 'wp-1778587255128-1dxcp0',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:Bathroom Group-001',
        name: 'Bathroom Group-001',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-32', 'rsMneTzaHKY.trb-33', 'rsMneTzaHKY.trb-34',
          'rsMneTzaHKY.trb-35', 'rsMneTzaHKY.trb-36', 'rsMneTzaHKY.trb-37',
          'rsMneTzaHKY.trb-38', 'rsMneTzaHKY.trb-3643', 'rsMneTzaHKY.trb-3650',
          'rsMneTzaHKY.trb-3652', 'rsMneTzaHKY.trb-3655', 'rsMneTzaHKY.trb-3662',
          'rsMneTzaHKY.trb-3665', 'rsMneTzaHKY.trb-3668', 'rsMneTzaHKY.trb-3672',
          'rsMneTzaHKY.trb-3676', 'rsMneTzaHKY.trb-3680', 'rsMneTzaHKY.trb-3684',
          'rsMneTzaHKY.trb-3689', 'rsMneTzaHKY.trb-3696', 'rsMneTzaHKY.trb-3703',
          'rsMneTzaHKY.trb-3706', 'rsMneTzaHKY.trb-3709', 'rsMneTzaHKY.trb-3712',
          'rsMneTzaHKY.trb-3715', 'rsMneTzaHKY.trb-3718', 'rsMneTzaHKY.trb-3721',
          'rsMneTzaHKY.trb-3724', 'rsMneTzaHKY.trb-3727', 'rsMneTzaHKY.trb-3730',
          'rsMneTzaHKY.trb-8396', 'rsMneTzaHKY.trb-8429', 'rsMneTzaHKY.trb-8430',
          'rsMneTzaHKY.trb-8431', 'rsMneTzaHKY.trb-8432', 'rsMneTzaHKY.trb-8434',
          'rsMneTzaHKY.trb-8435', 'rsMneTzaHKY.trb-8436', 'rsMneTzaHKY.trb-8437',
        ],
        assemblyColor: '#E63946',
        fabDataAssembly: { ready: false },
        materials: ['Alloy', 'Carbon'],
        workPackageId: 'wp-1778587294329-ro3ovy',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:EMT-2',
        name: 'EMT-2',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: ['rsMneTzaHKY.trb-630', 'rsMneTzaHKY.trb-631'],
        assemblyColor: '#2ECC71',
        fabDataAssembly: { ready: false },
        materials: ['Copper', 'Malleable'],
        workPackageId: 'wp-1778587320210-snxr1q',
      },
      {
        fabItemType: 'assembly',
        id: 'rsMneTzaHKY::drawing-spool:MC-ROOM 401-01',
        name: 'MC-ROOM 401-01',
        domain: DomainType.Pipe,
        modelInfo: { modelId: 'rsMneTzaHKY', versionId: '', name: 'rsMneTzaHKY', isLoaded: true },
        itemIds: [
          'rsMneTzaHKY.trb-625', 'rsMneTzaHKY.trb-626', 'rsMneTzaHKY.trb-627',
          'rsMneTzaHKY.trb-628', 'rsMneTzaHKY.trb-629',
        ],
        assemblyColor: '#2196F3',
        fabDataAssembly: { ready: false },
        materials: ['Malleable', 'Aluminum'],
        workPackageId: 'wp-1778587320210-snxr1q',
      },
    ],
  };
}

function buildUniversityScienceSeed(): ModelWpSeed {
  return {
    modelId: 'university-science-seed',
    modelFileName: 'University Science Lab MEP.trb',
    projectId: 'PROJ-006',
    trimbleConnectProjectId: 'fw1diuMv6YY',
    workPackages: [],
    assemblies: [],
  };
}

/** Authoritative per-model registry (extend for additional Corsa projects / TRB files). */
export const MODEL_WP_SEED: ModelWpSeed[] = [buildWestminsterSeed(), buildUniversityScienceSeed()];

/** In-memory extras (viewer-created) keyed by logical model key (TC file id or seed modelId). */
const runtimeExtraByModelKey = new Map<string, { workPackages: IFabItem[]; assemblies: IFabItem[] }>();

function normalizeFileKey(name: string): string {
  return name.trim().toLowerCase();
}

/** Resolve seed row by Trimble file id and/or file name (including after dashboard open). */
export function resolveModelWpSeed(panelModelId: string, fileName?: string): ModelWpSeed | undefined {
  const fileKey = fileName ? normalizeFileKey(fileName) : '';
  const hit = MODEL_WP_SEED.find((s) => {
    if (s.modelId === panelModelId) return true;
    if (s.trimbleFileId && s.trimbleFileId === panelModelId) return true;
    if (fileKey && normalizeFileKey(s.modelFileName) === fileKey) return true;
    if (fileKey && fileKey.endsWith(normalizeFileKey(s.modelFileName))) return true;
    return false;
  });
  if (hit) {
    const clone: ModelWpSeed = {
      ...hit,
      workPackages: hit.workPackages.map((w) => ({ ...w, children: w.children ? [...w.children] : [] })),
      assemblies: hit.assemblies.map((a) => ({ ...a })),
    };
    return mergeRuntime(panelModelId, clone);
  }

  if (runtimeExtraByModelKey.has(panelModelId)) {
    const extra = runtimeExtraByModelKey.get(panelModelId)!;
    if (extra.workPackages.length || extra.assemblies.length) {
      return {
        modelId: panelModelId,
        modelFileName: fileName ?? panelModelId,
        projectId: 'PROJ-001',
        workPackages: extra.workPackages,
        assemblies: extra.assemblies,
      };
    }
  }
  return undefined;
}

function mergeRuntime(panelModelId: string, seed: ModelWpSeed): ModelWpSeed {
  const extra = runtimeExtraByModelKey.get(panelModelId);
  if (!extra) return seed;
  return {
    ...seed,
    workPackages: [...seed.workPackages, ...extra.workPackages],
    assemblies: [...seed.assemblies, ...extra.assemblies],
  };
}

/** Deep-clone an {@link IFabItem} for the runtime registry (drops `parent` to avoid cycles). */
function cloneFabItemWithoutParent(item: IFabItem): IFabItem {
  const { parent: _p, children, ...rest } = item;
  const next = { ...rest } as IFabItem;
  if (children?.length) {
    next.children = children.map((c) => cloneFabItemWithoutParent(c));
  }
  return next;
}

/** Attach viewer-created fabrication rows for this TC file id (session-only). */
export function appendRuntimeFabricationForModel(
  panelModelId: string,
  wp: IFabItem,
  assemblies: IFabItem[] = []
): void {
  let bucket = runtimeExtraByModelKey.get(panelModelId);
  if (!bucket) {
    bucket = { workPackages: [], assemblies: [] };
    runtimeExtraByModelKey.set(panelModelId, bucket);
  }
  const wpClone = cloneFabItemWithoutParent(wp);
  const wpIdx = bucket.workPackages.findIndex((w) => w.id === wpClone.id);
  if (wpIdx === -1) {
    bucket.workPackages.push(wpClone);
  } else {
    bucket.workPackages[wpIdx] = wpClone;
  }
  for (const a of assemblies) {
    const ac = cloneFabItemWithoutParent(a);
    const ai = bucket.assemblies.findIndex((x) => x.id === ac.id);
    if (ai === -1) {
      bucket.assemblies.push(ac);
    } else {
      bucket.assemblies[ai] = ac;
    }
  }
}

function serializeBound3d(
  b: NonNullable<IFabItem['dimensions']>,
  pad: string
): string {
  const p = `${pad}  `;
  return [
    `${pad}{`,
    `${p}min: { x: ${b.min.x}, y: ${b.min.y}, z: ${b.min.z} },`,
    `${p}max: { x: ${b.max.x}, y: ${b.max.y}, z: ${b.max.z} },`,
    `${pad}},`,
  ].join('\n');
}

/**
 * Serialize a fabrication item as a paste-ready TypeScript object literal (no `parent` links).
 */
function serializeFabItemForSeed(item: IFabItem, depth: number): string {
  const pad = '  '.repeat(depth);
  const p1 = '  '.repeat(depth + 1);
  const lines: string[] = [`${pad}{`];

  const addLine = (s: string) => lines.push(s);

  addLine(`${p1}fabItemType: ${JSON.stringify(item.fabItemType)},`);
  addLine(`${p1}id: ${JSON.stringify(item.id)},`);
  addLine(`${p1}name: ${JSON.stringify(item.name)},`);

  if (item.description !== undefined) addLine(`${p1}description: ${JSON.stringify(item.description)},`);
  if (item.domain !== undefined) addLine(`${p1}domain: ${JSON.stringify(item.domain)},`);

  if (item.modelInfo) {
    const m = item.modelInfo;
    addLine(`${p1}modelInfo: {`);
    addLine(`${p1}  modelId: ${JSON.stringify(m.modelId)},`);
    addLine(`${p1}  versionId: ${JSON.stringify(m.versionId)},`);
    addLine(`${p1}  name: ${JSON.stringify(m.name)},`);
    addLine(`${p1}  isLoaded: ${m.isLoaded},`);
    if (m.placementPos) {
      const pos = m.placementPos;
      addLine(`${p1}  placementPos: { x: ${pos.x}, y: ${pos.y}, z: ${pos.z} },`);
    }
    addLine(`${p1}},`);
  }

  if (item.itemIds?.length) {
    addLine(`${p1}itemIds: ${JSON.stringify(item.itemIds)},`);
  }
  if (item.assemblyColor !== undefined) addLine(`${p1}assemblyColor: ${JSON.stringify(item.assemblyColor)},`);
  if (item.isColorized !== undefined) addLine(`${p1}isColorized: ${JSON.stringify(item.isColorized)},`);
  if (item.isTagged !== undefined) addLine(`${p1}isTagged: ${JSON.stringify(item.isTagged)},`);
  if (item.tagHangers !== undefined) addLine(`${p1}tagHangers: ${item.tagHangers},`);

  if (item.fabDataAssembly) {
    const f = item.fabDataAssembly;
    addLine(`${p1}fabDataAssembly: {`);
    addLine(`${p1}  ready: ${f.ready},`);
    if (f.assemblyStatus !== undefined) {
      addLine(`${p1}  assemblyStatus: ${JSON.stringify(f.assemblyStatus)},`);
    }
    addLine(`${p1}},`);
  }

  if (item.materials?.length) {
    addLine(`${p1}materials: ${JSON.stringify(item.materials)},`);
  }

  if (item.workPackageColor !== undefined) {
    addLine(`${p1}workPackageColor: ${JSON.stringify(item.workPackageColor)},`);
  }
  if (item.workshopSlug !== undefined) {
    addLine(`${p1}workshopSlug: ${JSON.stringify(item.workshopSlug)},`);
  }
  if (item.fabDataWorkPackage) {
    const f = item.fabDataWorkPackage;
    addLine(`${p1}fabDataWorkPackage: {`);
    if (f.status !== undefined) addLine(`${p1}  status: ${JSON.stringify(f.status)},`);
    addLine(`${p1}},`);
  }

  if (item.orgId !== undefined) addLine(`${p1}orgId: ${JSON.stringify(item.orgId)},`);
  if (item.drawingId !== undefined) addLine(`${p1}drawingId: ${JSON.stringify(item.drawingId)},`);
  if (item.workPackageId !== undefined) addLine(`${p1}workPackageId: ${JSON.stringify(item.workPackageId)},`);
  if (item.workPackageGroupId !== undefined) {
    addLine(`${p1}workPackageGroupId: ${JSON.stringify(item.workPackageGroupId)},`);
  }

  const toDate = (d: Date | undefined): Date | undefined =>
    d instanceof Date && !isNaN(d.getTime()) ? d : undefined;
  const sDate = toDate(item.startDate);
  if (sDate) addLine(`${p1}startDate: new Date(${JSON.stringify(sDate.toISOString())}),`);
  const dDate = toDate(item.deliveryDate);
  if (dDate) addLine(`${p1}deliveryDate: new Date(${JSON.stringify(dDate.toISOString())}),`);
  if (item.createdBy !== undefined) addLine(`${p1}createdBy: ${JSON.stringify(item.createdBy)},`);
  const cDate = toDate(item.createdDate);
  if (cDate) addLine(`${p1}createdDate: new Date(${JSON.stringify(cDate.toISOString())}),`);
  const sxDate = toDate(item.sxExportDate);
  if (sxDate) addLine(`${p1}sxExportDate: new Date(${JSON.stringify(sxDate.toISOString())}),`);

  if (item.totalWeight !== undefined) addLine(`${p1}totalWeight: ${item.totalWeight},`);
  if (item.dimensions) {
    addLine(`${p1}dimensions:`);
    lines.push(serializeBound3d(item.dimensions, p1));
  }
  if (item.partCount !== undefined) addLine(`${p1}partCount: ${item.partCount},`);

  if (item.children?.length) {
    addLine(`${p1}children: [`);
    for (const c of item.children) {
      lines.push(serializeFabItemForSeed(c, depth + 2) + ',');
    }
    addLine(`${p1}],`);
  }

  addLine(`${pad}}`);
  return lines.join('\n');
}

function formatSeedCommentForModelKey(panelModelId: string): string {
  const matchBySeedId = MODEL_WP_SEED.find((s) => s.modelId === panelModelId);
  if (matchBySeedId) {
    return `// panelModelId: ${panelModelId} — matches static seed: ${matchBySeedId.modelFileName} (${matchBySeedId.projectId})\n// Paste workPackages/assemblies below into build*Seed() for that model.`;
  }
  const key = normalizeFileKey(panelModelId);
  const matchFile = MODEL_WP_SEED.find(
    (s) =>
      key.includes(normalizeFileKey(s.modelFileName)) ||
      normalizeFileKey(s.modelFileName).includes(key.replace(/\.trb$/i, ''))
  );
  if (matchFile) {
    return `// panelModelId: ${panelModelId} — likely: ${matchFile.modelFileName} (${matchFile.projectId})\n// Paste into build*Seed() that uses that TRB name / project.`;
  }
  return `// panelModelId: ${panelModelId}\n// Map this Trimble file id to the correct buildWestminsterSeed / buildUniversityScienceSeed return object.`;
}

/**
 * Export a paste-ready TypeScript fragment for every model key that has runtime-recorded WPs/assemblies.
 * Use from a dev-only control after authoring examples in the viewer; paste into {@link MODEL_WP_SEED} builders.
 */
export function exportSeedSnapshot(): string {
  if (runtimeExtraByModelKey.size === 0) {
    return [
      '// No runtime extras recorded yet.',
      '// Load a model, create work packages/assemblies, then re-export.',
      '// Known seeds:',
      ...MODEL_WP_SEED.map(
        (s) =>
          `//   - ${s.modelFileName}  modelId=${s.modelId}  projectId=${s.projectId}  tc=${s.trimbleConnectProjectId ?? '?'}`
      ),
    ].join('\n');
  }

  const blocks: string[] = [
    '// --- Runtime fabrication snapshot (paste into model-work-packages.mock seed builders) ---',
    '// After paste, remove duplicate runtime-only entries if you also keep appendRuntimeFabricationForModel calls.',
    '',
  ];

  for (const [modelKey, extra] of runtimeExtraByModelKey) {
    if (!extra.workPackages.length && !extra.assemblies.length) continue;
    blocks.push(formatSeedCommentForModelKey(modelKey));
    blocks.push('workPackages: [');
    for (const wp of extra.workPackages) {
      blocks.push(serializeFabItemForSeed(wp, 2) + ',');
    }
    blocks.push('],');
    blocks.push('assemblies: [');
    for (const a of extra.assemblies) {
      blocks.push(serializeFabItemForSeed(a, 2) + ',');
    }
    blocks.push('],');
    blocks.push('');
  }

  return blocks.join('\n');
}

/**
 * Export a paste-ready TypeScript fragment from **live store state** for the given model.
 * Unlike {@link exportSeedSnapshot} (which only reads the runtime registry), this captures
 * the full WP tree including loose containers, groups, and all assembly linkages.
 */
export function exportStoreSnapshotForModel(
  panelModelId: string,
  workPackages: IFabItem[],
  assemblies: IFabItem[]
): string {
  if (!workPackages.length && !assemblies.length) {
    return '// No work packages or assemblies in the store for this model.';
  }

  const blocks: string[] = [
    '// --- Store snapshot for model (paste into model-work-packages.mock seed builders) ---',
    formatSeedCommentForModelKey(panelModelId),
    '',
    'workPackages: [',
  ];

  for (const wp of workPackages) {
    const clean = cloneFabItemWithoutParent(wp);
    blocks.push(serializeFabItemForSeed(clean, 2) + ',');
  }
  blocks.push('],');
  blocks.push('assemblies: [');
  for (const a of assemblies) {
    const clean = cloneFabItemWithoutParent(a);
    blocks.push(serializeFabItemForSeed(clean, 2) + ',');
  }
  blocks.push('],');

  return blocks.join('\n');
}

/** Seeds that belong to a Trimble Connect project UUID (for home background fallback). */
export function getSeedsForTrimbleProject(tcProjectId: string): ModelWpSeed[] {
  return MODEL_WP_SEED.filter((s) => s.trimbleConnectProjectId === tcProjectId);
}

/** Find static seed entry that defines this work package id (for focus navigation). */
export function findSeedForWorkPackageId(workPackageId: string): ModelWpSeed | undefined {
  return MODEL_WP_SEED.find((s) => s.workPackages.some((wp) => wp.id === workPackageId));
}

/**
 * Find the panel model key (TC file id) under which a runtime-created
 * work package was registered. Used by focus navigation to resolve the
 * correct model for dynamically created WPs not present in MODEL_WP_SEED.
 */
export function findRuntimeModelKeyForWorkPackageId(workPackageId: string): string | undefined {
  for (const [modelKey, extra] of runtimeExtraByModelKey.entries()) {
    if (extra.workPackages.some((wp) => wp.id === workPackageId)) {
      return modelKey;
    }
  }
  return undefined;
}

/** Static Corsa id for known Trimble Connect staging UUIDs used in mock seeds. */
export function corsaProjectIdForTrimble(tcProjectId: string): string | undefined {
  const map: Record<string, string> = {
    yo3lngPShY4: 'PROJ-001',
    fw1diuMv6YY: 'PROJ-006',
  };
  return map[tcProjectId];
}