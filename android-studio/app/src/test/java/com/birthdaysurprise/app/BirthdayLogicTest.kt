package com.birthdaysurprise.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import com.birthdaysurprise.app.domain.BirthdayLogic
import com.birthdaysurprise.app.domain.BookFlipState

class BirthdayLogicTest {

    @Test
    fun timelineStartsWithCountdownAndEndsWithHeart() {
        val steps = BirthdayLogic.buildSequenceTimeline("Sonu", "Happy", "Birthday")
        assertEquals(7, steps.size)
        assertEquals("3", steps[0].text)
        assertEquals("2", steps[1].text)
        assertEquals("1", steps[2].text)
        assertEquals("Happy", steps[3].text)
        assertEquals("Birthday", steps[4].text)
        assertEquals("Sonu", steps[5].text)
        assertTrue(steps[6].isHeart)
    }

    @Test
    fun blankRecipientFallsBackToSonu() {
        assertEquals("Sonu", BirthdayLogic.sanitizeName("   "))
        val steps = BirthdayLogic.buildSequenceTimeline("")
        assertEquals("Sonu", steps[5].text)
    }

    @Test
    fun heartCollagePointsAreBoundedAndCountMatches() {
        val slots = BirthdayLogic.generateHeartCollagePoints(16)
        assertEquals(16, slots.size)
        slots.forEach { slot ->
            assertTrue("nx out of bounds: ${slot.nx}", slot.nx in -1.0f..1.0f)
            assertTrue("ny out of bounds: ${slot.ny}", slot.ny in -1.0f..1.0f)
        }
    }

    @Test
    fun heartCollageIsApproximatelySymmetricAroundCenter() {
        val slots = BirthdayLogic.generateHeartCollagePoints(16)
        val meanX = slots.map { it.nx.toDouble() }.average()
        assertTrue("Heart should be centered horizontally, meanX=$meanX", kotlin.math.abs(meanX) < 0.08)
    }

    @Test
    fun bookFlipStateAdvancesAndRewindsSafely() {
        val closed = BookFlipState(isOpen = false, spreadIndex = 0)
        val opened = BirthdayLogic.computeNextBookStep(closed, spreadCount = 3)
        assertTrue(opened.isOpen)
        assertEquals(0, opened.spreadIndex)

        val second = BirthdayLogic.computeNextBookStep(opened, spreadCount = 3)
        assertEquals(1, second.spreadIndex)

        val last = BirthdayLogic.computeNextBookStep(second, spreadCount = 3)
        assertEquals(2, last.spreadIndex)

        val clamped = BirthdayLogic.computeNextBookStep(last, spreadCount = 3)
        assertEquals(2, clamped.spreadIndex)

        val backToCover = BirthdayLogic.computePrevBookStep(opened)
        assertFalse(backToCover.isOpen)
        assertEquals(0, backToCover.spreadIndex)
    }
}
