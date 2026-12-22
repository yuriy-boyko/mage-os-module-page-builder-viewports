<?php
declare(strict_types=1);

namespace MageOS\PageBuilderViewports\Test\Unit\Model;

use MageOS\PageBuilderViewports\Model\PresetsProvider;
use Magento\Framework\App\Config\ScopeConfigInterface;
use PHPUnit\Framework\TestCase;

class PresetsProviderTest extends TestCase
{
    private function provider(?string $value): PresetsProvider
    {
        $config = $this->createStub(ScopeConfigInterface::class);
        $config->method('getValue')->willReturn($value);

        return new PresetsProvider($config);
    }

    public function testParsesLinesInOrder(): void
    {
        $this->assertSame(
            [['label' => 'Laptop', 'width' => 1280], ['label' => 'Phone', 'width' => 390]],
            $this->provider("Laptop|1280\r\nPhone | 390")->getPresets()
        );
    }

    public function testIgnoresInvalidAndDuplicateLines(): void
    {
        $value = "|1000\nNoWidth\nText|abc\nNeg|-5\nSmall|100\nHuge|9999\nDec|10.5\nA|800\nB|800\n<b>Tag</b>|900";

        $this->assertSame(
            [['label' => 'A', 'width' => 800], ['label' => 'Tag', 'width' => 900]],
            $this->provider($value)->getPresets()
        );
    }

    public function testKeepsOnlyWidthsWithinTheLimits(): void
    {
        $this->assertSame(
            [['label' => 'Min', 'width' => 320], ['label' => 'Max', 'width' => 3840]],
            $this->provider("Below|319\nMin|320\nMax|3840\nAbove|3841")->getPresets()
        );
    }

    public function testEmptyValueGivesNoPresets(): void
    {
        $this->assertSame([], $this->provider(null)->getPresets());
    }
}
